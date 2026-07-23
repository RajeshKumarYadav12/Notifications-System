import { Router } from "express";
import { UserController } from "../controllers/UserController.js";

const router = Router();

router.get("/:userId/notifications", UserController.getNotifications);
router.get("/:userId/preferences", UserController.getPreferences);
router.post("/:userId/preferences", UserController.setPreferences);

export default router;
