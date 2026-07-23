import { prisma } from '../config/db.js';

export class UserService {
  static async getUserNotifications(userId) {
    return prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { deliveries: true }
    });
  }

  static async getUserPreferences(userId) {
    let prefs = await prisma.userPreference.findUnique({
      where: { userId }
    });
    
    if (!prefs) {
      prefs = { userId, emailEnabled: true, smsEnabled: true, pushEnabled: true, webhookUrl: null };
    }
    return prefs;
  }

  static async setUserPreferences(userId, data) {
    const { emailEnabled, smsEnabled, pushEnabled, webhookUrl } = data;
    return prisma.userPreference.upsert({
      where: { userId },
      update: {
        emailEnabled: emailEnabled ?? true,
        smsEnabled: smsEnabled ?? true,
        pushEnabled: pushEnabled ?? true,
        webhookUrl: webhookUrl ?? null
      },
      create: {
        userId,
        emailEnabled: emailEnabled ?? true,
        smsEnabled: smsEnabled ?? true,
        pushEnabled: pushEnabled ?? true,
        webhookUrl: webhookUrl ?? null
      }
    });
  }
}
