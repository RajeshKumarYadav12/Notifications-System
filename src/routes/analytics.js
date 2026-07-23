import { Router } from "express";
import { AnalyticsController } from "../controllers/AnalyticsController.js";

const router = Router();

router.get("/", AnalyticsController.getStats);

export default router;
