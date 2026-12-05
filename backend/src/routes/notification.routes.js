import { Router } from "express";
import { getNotifications, markAsRead } from "../controllers/notification.controller.js";
import { validate } from "../middleware/validate.js";
import { authenticate } from "../middleware/auth.js";
import { paramsIdSchema } from "../validators/schemas.js";

const router = Router();

// All notification endpoints require user authentication
router.use(authenticate);

router.get("/", getNotifications);
router.put("/:id/read", validate(paramsIdSchema), markAsRead);

export default router;
