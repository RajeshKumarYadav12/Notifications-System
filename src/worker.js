import { Worker } from 'bullmq';
import { redisClient } from './config/redis.js';
import { WorkerService } from './services/WorkerService.js';

const worker = new Worker('notifications', async (job) => {
  await WorkerService.processJob(job);
}, { connection: redisClient });

worker.on('failed', async (job, err) => {
  await WorkerService.handleJobFailure(job);
});

console.log('Worker started');
