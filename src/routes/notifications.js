import { Router } from 'express';
import { NotificationController } from '../controllers/NotificationController.js';
import { validate } from '../middlewares/validate.js';
import { notificationSchema, batchNotificationSchema } from '../validators/notificationValidator.js';

const router = Router();

router.post("/", validate(notificationSchema), NotificationController.create);
router.post(
  "/batch",
  validate(batchNotificationSchema),
  NotificationController.createBatch,
);
router.get("/:id", NotificationController.getById);

export default router;
