import CartService from "../services/cart.service.js";
import { sendSuccess } from "../utils/response.js";

/**
 * Controller: Get user cart
 */
export const getCart = async (req, res, next) => {
  try {
    const cart = await CartService.getCart(req.user.id);
    return sendSuccess(res, "Cart details retrieved successfully.", { cart });
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Add item to cart
 */
export const addCartItem = async (req, res, next) => {
  try {
    const { variantId, quantity } = req.body;
    const cart = await CartService.addCartItem(req.user.id, variantId, quantity || 1);
    return sendSuccess(res, "Item added to cart.", { cart });
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Update item quantity in cart
 */
export const updateCartItem = async (req, res, next) => {
  try {
    const { variantId, quantity } = req.body;
    const cart = await CartService.updateCartItem(req.user.id, variantId, quantity);
    return sendSuccess(res, "Cart quantity updated.", { cart });
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Remove item from cart
 */
export const removeCartItem = async (req, res, next) => {
  try {
    const { variantId } = req.params;
    const cart = await CartService.removeCartItem(req.user.id, variantId);
    return sendSuccess(res, "Item removed from cart.", { cart });
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Clear entire cart
 */
export const clearCart = async (req, res, next) => {
  try {
    const cart = await CartService.clearCart(req.user.id);
    return sendSuccess(res, "Cart cleared successfully.", { cart });
  } catch (err) {
    next(err);
  }
};

export default {
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart,
};
