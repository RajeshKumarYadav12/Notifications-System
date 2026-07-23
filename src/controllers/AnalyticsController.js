import { AnalyticsService } from '../services/AnalyticsService.js';

export class AnalyticsController {
  static async getStats(req, res, next) {
    try {
      const { days = 7 } = req.query;
      const stats = await AnalyticsService.getDeliveryStats(days);
      res.json(stats);
    } catch (err) {
      next(err);
    }
  }
}
