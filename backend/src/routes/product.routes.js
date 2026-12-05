import { Router } from "express";
import {
  getProducts,
  getProductById,
  addProduct,
  updateProduct,
  deleteProduct,
  getRelatedProducts,
} from "../controllers/product.controller.js";
import { validate } from "../middleware/validate.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { productSchema, updateProductSchema, paramsIdSchema } from "../validators/schemas.js";

const router = Router();

// Public routes
router.get("/", getProducts);
router.get("/:id", validate(paramsIdSchema), getProductById);
router.get("/:id/related", validate(paramsIdSchema), getRelatedProducts);

// Admin-only protected routes
router.post("/", authenticate, authorize("ADMIN"), validate(productSchema), addProduct);
router.put(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  validate(paramsIdSchema),
  validate(updateProductSchema),
  updateProduct,
);
router.delete("/:id", authenticate, authorize("ADMIN"), validate(paramsIdSchema), deleteProduct);

export default router;
