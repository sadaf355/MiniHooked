import { Router } from "express";
import {
  getOrders,
  getOrderById,
  addOrder,
  updateOrderStatus,
  cancelOrder,
  addPaymentProof,
  approvePayment,
  rejectPayment,
} from "../controllers/order.controller.js";
import { validate } from "../middleware/validate.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { orderSchema, paramsIdSchema } from "../validators/schemas.js";

const router = Router();

// All order endpoints require authentication
router.use(authenticate);

router.get("/", getOrders);
router.get("/:id", validate(paramsIdSchema), getOrderById);
router.post("/", validate(orderSchema), addOrder);
router.post("/:id/cancel", validate(paramsIdSchema), cancelOrder);
router.post("/:id/payment-proof", validate(paramsIdSchema), addPaymentProof);
router.put("/:id/payment/approve", authorize("ADMIN"), validate(paramsIdSchema), approvePayment);
router.put("/:id/payment/reject", authorize("ADMIN"), validate(paramsIdSchema), rejectPayment);

// Admin only status updates
router.put("/:id/status", authorize("ADMIN"), validate(paramsIdSchema), updateOrderStatus);

export default router;
