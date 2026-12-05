import { Router } from "express";
import { getAdminAnalytics } from "../controllers/analytics.controller.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

// Analytics endpoints require admin authorization
router.use(authenticate, authorize("ADMIN"));

router.get("/", getAdminAnalytics);

export default router;
