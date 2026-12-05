import { Router } from "express";
import {
  getReturns,
  createReturn,
  approveReturn,
  rejectReturn,
} from "../controllers/return.controller.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { paramsIdSchema, returnRequestSchema } from "../validators/schemas.js";
const router = Router();
router.use(authenticate);
router.post("/orders/:id", validate(paramsIdSchema), validate(returnRequestSchema), createReturn);
router.get("/", authorize("ADMIN"), getReturns);
router.put("/:id/approve", authorize("ADMIN"), validate(paramsIdSchema), approveReturn);
router.put("/:id/reject", authorize("ADMIN"), validate(paramsIdSchema), rejectReturn);
export default router;
