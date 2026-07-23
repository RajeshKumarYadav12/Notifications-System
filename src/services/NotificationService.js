import { prisma } from '../config/db.js';
import { notificationQueue, PRIORITY_MAP } from '../config/queue.js';

export class NotificationService {
  static async createNotification(data) {
    const existing = await prisma.notification.findUnique({
      where: { idempotencyKey: data.idempotency_key },
      include: { deliveries: true }
    });
    
    if (existing) return existing;

    const notification = await prisma.notification.create({
      data: {
        userId: data.user_id,
        idempotencyKey: data.idempotency_key,
        priority: data.priority,
        templateName: data.template_name,
        templateData: data.template_data,
        deliveries: {
          create: data.channels.map(channel => ({ channel }))
        }
      },
      include: { deliveries: true }
    });

    const priority = PRIORITY_MAP[data.priority] || 3;
    const jobs = notification.deliveries.map(d => ({
      name: 'process-delivery',
      data: { deliveryId: d.id },
      opts: { priority, attempts: 4, backoff: { type: 'exponential', delay: 1000 } }
    }));

    await notificationQueue.addBulk(jobs);
    return notification;
  }

  static async createBatchNotifications(batchData) {
    const results = [];
    const jobsToQueue = [];

    for (const data of batchData) {
      let notification = await prisma.notification.findUnique({
        where: { idempotencyKey: data.idempotency_key },
        include: { deliveries: true }
      });
      
      if (!notification) {
        notification = await prisma.notification.create({
          data: {
            userId: data.user_id,
            idempotencyKey: data.idempotency_key,
            priority: data.priority,
            templateName: data.template_name,
            templateData: data.template_data,
            deliveries: {
              create: data.channels.map(channel => ({ channel }))
            }
          },
          include: { deliveries: true }
        });
        
        const priority = PRIORITY_MAP[data.priority] || 3;
        notification.deliveries.forEach(d => {
          jobsToQueue.push({
            name: 'process-delivery',
            data: { deliveryId: d.id },
            opts: { priority, attempts: 4, backoff: { type: 'exponential', delay: 1000 } }
          });
        });
      }
      results.push(notification);
    }

    if (jobsToQueue.length > 0) {
      await notificationQueue.addBulk(jobsToQueue);
    }
    
    return results;
  }

  static async getById(id) {
    return prisma.notification.findUnique({
      where: { id },
      include: { deliveries: true }
    });
  }
}
