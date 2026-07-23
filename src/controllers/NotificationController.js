import { NotificationService } from '../services/NotificationService.js';

export class NotificationController {
  static async create(req, res, next) {
    try {
      const notification = await NotificationService.createNotification(req.body);
      res.status(201).json(notification);
    } catch (err) {
      next(err);
    }
  }

  static async createBatch(req, res, next) {
    try {
      const results = await NotificationService.createBatchNotifications(req.body);
      res.status(201).json(results);
    } catch (err) {
      next(err);
    }
  }

  static async getById(req, res, next) {
    try {
      const notification = await NotificationService.getById(req.params.id);
      if (!notification) return res.status(404).json({ error: 'Not found' });
      res.json(notification);
    } catch (err) {
      next(err);
    }
  }
}
