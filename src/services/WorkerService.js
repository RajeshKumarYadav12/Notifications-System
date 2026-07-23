import { prisma } from '../config/db.js';
import axios from 'axios';
import CircuitBreaker from 'opossum';

const mockEmailProvider = async (content) => {
  console.log(`[Email Provider] Sending: ${content}`);
  if (Math.random() < 0.2) throw new Error('Mock Network Failure');
  return 'OK';
};

const mockSmsProvider = async (content) => {
  console.log(`[SMS Provider] Sending: ${content}`);
  if (Math.random() < 0.2) throw new Error('Mock Network Failure');
  return 'OK';
};

const mockPushProvider = async (content) => {
  console.log(`[Push Provider] Sending: ${content}`);
  return 'OK';
};

const breakerOptions = { timeout: 3000, errorThresholdPercentage: 50, resetTimeout: 10000 };
const emailBreaker = new CircuitBreaker(mockEmailProvider, breakerOptions);
const smsBreaker = new CircuitBreaker(mockSmsProvider, breakerOptions);
const pushBreaker = new CircuitBreaker(mockPushProvider, breakerOptions);

export class WorkerService {
  static async dispatchWebhook(userId, deliveryData) {
    try {
      const prefs = await prisma.userPreference.findUnique({ where: { userId } });
      if (prefs && prefs.webhookUrl) {
        await axios.post(prefs.webhookUrl, deliveryData).catch(() => {});
      }
    } catch (e) { }
  }

  static async processJob(job) {
    const { deliveryId } = job.data;
    
    const delivery = await prisma.delivery.findUnique({
      where: { id: deliveryId },
      include: { notification: true }
    });
    
    if (!delivery || ['SENT', 'SKIPPED', 'FAILED'].includes(delivery.status)) return;
    
    const notif = delivery.notification;
    let prefs = await prisma.userPreference.findUnique({ where: { userId: notif.userId } });
    
    if (prefs) {
      if (delivery.channel === 'EMAIL' && !prefs.emailEnabled) delivery.status = 'SKIPPED';
      if (delivery.channel === 'SMS' && !prefs.smsEnabled) delivery.status = 'SKIPPED';
      if (delivery.channel === 'PUSH' && !prefs.pushEnabled) delivery.status = 'SKIPPED';
    }
    
    if (delivery.status === 'SKIPPED') {
      await prisma.delivery.update({ where: { id: deliveryId }, data: { status: 'SKIPPED' } });
      return;
    }
    
    let content = notif.templateName;
    if (notif.templateData) {
      for (const [key, value] of Object.entries(notif.templateData)) {
        content = content.replace(new RegExp(`{{${key}}}`, 'g'), value);
      }
    }
    
    await prisma.delivery.update({ 
      where: { id: deliveryId }, 
      data: { attempts: { increment: 1 }, content } 
    });
    
    try {
      if (delivery.channel === 'EMAIL') await emailBreaker.fire(content);
      else if (delivery.channel === 'SMS') await smsBreaker.fire(content);
      else if (delivery.channel === 'PUSH') await pushBreaker.fire(content);
      
      const updated = await prisma.delivery.update({ where: { id: deliveryId }, data: { status: 'SENT' } });
      await WorkerService.dispatchWebhook(notif.userId, updated);
    } catch (err) {
      await prisma.delivery.update({ where: { id: deliveryId }, data: { errorLog: err.message } });
      throw err;
    }
  }

  static async handleJobFailure(job) {
    if (job.attemptsMade >= job.opts.attempts) {
      const updated = await prisma.delivery.update({ 
        where: { id: job.data.deliveryId }, 
        data: { status: 'FAILED' } 
      });
      const delivery = await prisma.delivery.findUnique({ where: { id: job.data.deliveryId }, include: { notification: true } });
      await WorkerService.dispatchWebhook(delivery.notification.userId, updated);
    }
  }
}
