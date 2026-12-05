import { Router } from "express";
import {
  getWishlist,
  addWishlistItem,
  removeWishlistItem,
  moveWishlistItemToCart,
  clearWishlist,
} from "../controllers/wishlist.controller.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

// All wishlist endpoints require customer authentication
router.use(authenticate);

router.get("/", getWishlist);
router.post("/items", addWishlistItem);
router.delete("/items/:variantId", removeWishlistItem);
router.post("/items/move-to-cart", moveWishlistItemToCart);
router.delete("/", clearWishlist);

export default router;
