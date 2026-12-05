import { Router } from "express";
import {
  getCategories,
  addCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/category.controller.js";
import { validate } from "../middleware/validate.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { categorySchema, paramsIdSchema } from "../validators/schemas.js";

const router = Router();

// Public routes
router.get("/", getCategories);

// Admin protected routes
router.post("/", authenticate, authorize("ADMIN"), validate(categorySchema), addCategory);
router.put(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  validate(paramsIdSchema),
  validate(categorySchema),
  updateCategory,
);
router.delete("/:id", authenticate, authorize("ADMIN"), validate(paramsIdSchema), deleteCategory);

export default router;
