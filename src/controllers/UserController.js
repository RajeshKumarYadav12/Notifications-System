import { UserService } from '../services/UserService.js';

export class UserController {
  static async getNotifications(req, res, next) {
    try {
      const notifications = await UserService.getUserNotifications(req.params.userId);
      res.json(notifications);
    } catch (err) {
      next(err);
    }
  }

  static async getPreferences(req, res, next) {
    try {
      const prefs = await UserService.getUserPreferences(req.params.userId);
      res.json(prefs);
    } catch (err) {
      next(err);
    }
  }

  static async setPreferences(req, res, next) {
    try {
      const prefs = await UserService.setUserPreferences(req.params.userId, req.body);
      res.json(prefs);
    } catch (err) {
      next(err);
    }
  }
}
