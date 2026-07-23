import { Router } from 'express';
import notificationRoutes from './notifications.js';
import userRoutes from './users.js';
import analyticsRoutes from './analytics.js';

const router = Router();

router.use('/notifications', notificationRoutes);
router.use('/users', userRoutes);
router.use('/analytics', analyticsRoutes);

export default router;
