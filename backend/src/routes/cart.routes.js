import { Router } from "express";
import {
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart,
} from "../controllers/cart.controller.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

// All cart endpoints require customer authentication
router.use(authenticate);

router.get("/", getCart);
router.post("/items", addCartItem);
router.put("/items", updateCartItem);
router.delete("/items/:variantId", removeCartItem);
router.delete("/", clearCart);

export default router;
