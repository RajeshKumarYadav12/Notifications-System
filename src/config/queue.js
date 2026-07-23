import { Queue } from 'bullmq';
import { redisClient } from './redis.js';

export const notificationQueue = new Queue('notifications', {
  connection: redisClient
});

export const PRIORITY_MAP = {
  'CRITICAL': 1,
  'HIGH': 2,
  'NORMAL': 3,
  'LOW': 4
};
