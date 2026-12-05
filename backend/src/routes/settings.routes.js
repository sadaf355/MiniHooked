import { Router } from "express";
import { getSettings, updateSettings } from "../controllers/settings.controller.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

// GET /api/v1/settings (Public - customer & home page need store settings)
router.get("/", getSettings);

// PUT /api/v1/settings (Admin protected)
router.put("/", authenticate, authorize("ADMIN"), updateSettings);

export default router;
