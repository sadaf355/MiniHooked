import { Router } from "express";
import {
  getReviews,
  addReview,
  approveReview,
  deleteReview,
  hideReview,
} from "../controllers/review.controller.js";
import { validate } from "../middleware/validate.js";
import { authenticate, optionalAuthenticate, authorize } from "../middleware/auth.js";
import { reviewSchema, paramsIdSchema } from "../validators/schemas.js";

const router = Router();

// Public / admin-aware review listing
router.get("/", optionalAuthenticate, getReviews);

// Customer protected routes
router.post("/", authenticate, validate(reviewSchema), addReview);

// Admin protected routes
router.put(
  "/:id/approve",
  authenticate,
  authorize("ADMIN"),
  validate(paramsIdSchema),
  approveReview,
);
router.put("/:id/hide", authenticate, authorize("ADMIN"), validate(paramsIdSchema), hideReview);
router.delete("/:id", authenticate, authorize("ADMIN"), validate(paramsIdSchema), deleteReview);

export default router;
