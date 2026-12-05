import OrderService, { submitPaymentProof, verifyPayment } from "../services/order.service.js";
import { sendSuccess } from "../utils/response.js";

/**
 * Controller: Get orders list (filters by role context)
 */
export const getOrders = async (req, res, next) => {
  try {
    const userId = req.user.role === "ADMIN" ? null : req.user.id;
    const result = await OrderService.getOrders(req.query, userId);
    return sendSuccess(res, "Orders retrieved successfully.", result);
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Get order details by ID
 */
export const getOrderById = async (req, res, next) => {
  try {
    const userId = req.user.role === "ADMIN" ? null : req.user.id;
    const order = await OrderService.getOrderById(req.params.id, userId);
    return sendSuccess(res, "Order details retrieved successfully.", { order });
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Checkout cart and place order
 */
export const addOrder = async (req, res, next) => {
  try {
    const order = await OrderService.createOrder(req.user.id, req.body);
    return sendSuccess(res, "Order placed successfully.", { order }, 201);
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Update status flow (ADMIN only)
 */
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, paymentStatus, trackingNumber, notes, adminNotes } = req.body;
    const order = await OrderService.updateOrderStatus(req.params.id, status, {
      paymentStatus,
      trackingNumber,
      notes,
      adminNotes,
    });
    return sendSuccess(res, "Order status updated successfully.", { order });
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Cancel order (Customer facing)
 */
export const cancelOrder = async (req, res, next) => {
  try {
    const order = await OrderService.cancelOrder(req.params.id, req.user.id);
    return sendSuccess(res, "Order cancelled successfully.", { order });
  } catch (err) {
    next(err);
  }
};

export const addPaymentProof = async (req, res, next) => {
  try {
    const order = await submitPaymentProof(req.params.id, req.user.id, req.body);
    return sendSuccess(res, "Payment details submitted for verification.", { order });
  } catch (err) {
    next(err);
  }
};
export const approvePayment = async (req, res, next) => {
  try {
    const order = await verifyPayment(req.params.id, true);
    return sendSuccess(res, "Payment verified and order confirmed.", { order });
  } catch (err) {
    next(err);
  }
};
export const rejectPayment = async (req, res, next) => {
  try {
    const order = await verifyPayment(req.params.id, false, req.body.reason || "");
    return sendSuccess(res, "Payment rejected.", { order });
  } catch (err) {
    next(err);
  }
};

export default {
  getOrders,
  getOrderById,
  addOrder,
  updateOrderStatus,
  cancelOrder,
  addPaymentProof,
  approvePayment,
  rejectPayment,
};
