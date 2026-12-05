import WishlistService from "../services/wishlist.service.js";
import { sendSuccess } from "../utils/response.js";

/**
 * Controller: Get user wishlist
 */
export const getWishlist = async (req, res, next) => {
  try {
    const wishlist = await WishlistService.getWishlist(req.user.id);
    return sendSuccess(res, "Wishlist items retrieved successfully.", { wishlist });
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Add item to wishlist
 */
export const addWishlistItem = async (req, res, next) => {
  try {
    const { variantId } = req.body;
    const wishlist = await WishlistService.addWishlistItem(req.user.id, variantId);
    return sendSuccess(res, "Item added to wishlist.", { wishlist });
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Remove item from wishlist
 */
export const removeWishlistItem = async (req, res, next) => {
  try {
    const { variantId } = req.params;
    const wishlist = await WishlistService.removeWishlistItem(req.user.id, variantId);
    return sendSuccess(res, "Item removed from wishlist.", { wishlist });
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Move item from wishlist to cart
 */
export const moveWishlistItemToCart = async (req, res, next) => {
  try {
    const { variantId } = req.body;
    const wishlist = await WishlistService.moveWishlistItemToCart(req.user.id, variantId);
    return sendSuccess(res, "Item moved from wishlist to cart.", { wishlist });
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Clear entire wishlist
 */
export const clearWishlist = async (req, res, next) => {
  try {
    const wishlist = await WishlistService.clearWishlist(req.user.id);
    return sendSuccess(res, "Wishlist cleared successfully.", { wishlist });
  } catch (err) {
    next(err);
  }
};

export default {
  getWishlist,
  addWishlistItem,
  removeWishlistItem,
  moveWishlistItemToCart,
  clearWishlist,
};
