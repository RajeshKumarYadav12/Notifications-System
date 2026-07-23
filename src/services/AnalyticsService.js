import { prisma } from '../config/db.js';

export class AnalyticsService {
  static async getDeliveryStats(days) {
    const dateLimit = new Date();
    dateLimit.setDate(dateLimit.getDate() - parseInt(days));

    const stats = await prisma.delivery.groupBy({
      by: ['channel', 'status'],
      _count: { _all: true },
      where: { createdAt: { gte: dateLimit } }
    });

    return {
      period: `Last ${days} days`,
      stats: stats.map(s => ({
        channel: s.channel,
        status: s.status,
        count: s._count._all
      }))
    };
  }
}
