import { Router } from "express";
import {
  getCustomRequests,
  addCustomRequest,
  updateCustomRequestStatus,
  customerApproval,
} from "../controllers/customRequest.controller.js";
import { validate } from "../middleware/validate.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { customOrderSchema, paramsIdSchema } from "../validators/schemas.js";

const router = Router();

// All custom requests endpoints require authentication
router.use(authenticate);

router.get("/", getCustomRequests);
router.post("/", validate(customOrderSchema), addCustomRequest);
router.post("/:id/approval", validate(paramsIdSchema), customerApproval);

// Admin only status updates
router.put("/:id/status", authorize("ADMIN"), validate(paramsIdSchema), updateCustomRequestStatus);

export default router;
