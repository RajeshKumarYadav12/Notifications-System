import { z } from "zod";

export const notificationSchema = z.object({
  user_id: z.string(),
  channels: z.array(z.enum(["EMAIL", "SMS", "PUSH"])),
  priority: z.enum(["CRITICAL", "HIGH", "NORMAL", "LOW"]).default("NORMAL"),
  template_name: z.string(),
  template_data: z.record(z.any()).default({}),
  idempotency_key: z.string(),
});

export const batchNotificationSchema = z.array(notificationSchema);
