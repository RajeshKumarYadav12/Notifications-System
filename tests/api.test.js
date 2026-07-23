import request from 'supertest';
import app from '../src/app.js';
import { prisma } from '../src/db.js';
import { notificationQueue } from '../src/queue.js';

jest.mock('../src/queue.js', () => ({
  notificationQueue: {
    addBulk: jest.fn().mockResolvedValue(true)
  },
  PRIORITY_MAP: { CRITICAL: 1, HIGH: 2, NORMAL: 3, LOW: 4 }
}));

describe('API Endpoints', () => {
  beforeAll(async () => {
    await prisma.delivery.deleteMany();
    await prisma.notification.deleteMany();
    await prisma.userPreference.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should create a notification', async () => {
    const res = await request(app)
      .post('/notifications')
      .send({
        user_id: 'test-user',
        channels: ['EMAIL', 'SMS'],
        priority: 'HIGH',
        template_name: 'Hello {{name}}',
        template_data: { name: 'Bob' },
        idempotency_key: 'key-1'
      });
    
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.deliveries.length).toBe(2);
    expect(notificationQueue.addBulk).toHaveBeenCalled();
  });

  it('should handle idempotency', async () => {
    const res = await request(app)
      .post('/notifications')
      .send({
        user_id: 'test-user',
        channels: ['EMAIL', 'SMS'],
        priority: 'HIGH',
        template_name: 'Hello {{name}}',
        template_data: { name: 'Bob' },
        idempotency_key: 'key-1'
      });
    
    expect(res.statusCode).toEqual(200); 
  });

  it('should set user preferences', async () => {
    const res = await request(app)
      .post('/users/test-user/preferences')
      .send({
        emailEnabled: true,
        smsEnabled: false,
        pushEnabled: false
      });
    
    expect(res.statusCode).toEqual(200);
    expect(res.body.smsEnabled).toBe(false);
  });
});
