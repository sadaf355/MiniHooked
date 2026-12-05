import prisma from "../config/database.js";
import AppError from "../utils/AppError.js";
import { getCart, clearCart } from "./cart.service.js";
import { createNotification } from "./notification.service.js";
import { alertAdmin, sendOrderEmail } from "./outboundNotifications.service.js";

/**
 * Service: Load orders list (supports pagination and filtering)
 */
export const getOrders = async (filters = {}, userId = null) => {
  const { page = 1, limit = 10, status, paymentStatus, search } = filters;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const take = parseInt(limit);

  const where = {};

  // Scope to current logged customer
  if (userId) {
    where.userId = userId;
  }

  if (status) {
    where.orderStatus = status;
  }

  if (paymentStatus) {
    where.paymentStatus = paymentStatus;
  }

  if (search) {
    where.OR = [
      { id: { contains: search, mode: "insensitive" } },
      { trackingNumber: { contains: search, mode: "insensitive" } },
    ];
  }

  const [total, orders] = await prisma.$transaction([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: "desc" },
      include: {
        orderItems: {
          include: {
            variant: {
              include: {
                product: {
                  include: { images: { where: { isPrimary: true } } },
                },
              },
            },
          },
        },
        address: true,
        user: {
          select: { id: true, name: true, email: true, phone: true },
        },
      },
    }),
  ]);

  return {
    total,
    page: parseInt(page),
    limit: parseInt(limit),
    totalPages: Math.ceil(total / limit),
    orders,
  };
};

/**
 * Service: Load single order details with its timeline log
 */
export const getOrderById = async (id, userId = null) => {
  const where = { id };
  if (userId) {
    where.userId = userId;
  }

  const order = await prisma.order.findFirst({
    where,
    include: {
      orderItems: {
        include: {
          variant: {
            include: {
              product: {
                include: { images: { where: { isPrimary: true } } },
              },
            },
          },
        },
      },
      address: true,
      timeline: {
        orderBy: { createdAt: "asc" },
      },
      user: {
        select: { id: true, name: true, email: true, phone: true },
      },
    },
  });

  if (!order) {
    throw new AppError("Order not found.", 404);
  }

  return order;
};

/**
 * Service: Create order from shopping cart
 */
export const createOrder = async (userId, orderData) => {
  const { addressId, paymentMethod, notes } = orderData;

  // 1. Get current cart items
  const cartData = await getCart(userId);
  if (cartData.items.length === 0) {
    throw new AppError("Cannot place order. Shopping cart is empty.", 400);
  }

  // 2. Verify all items are in stock before checkout
  for (const item of cartData.items) {
    if (item.quantity > item.stock) {
      throw new AppError(
        `Overselling prevented. Product "${item.name}" has insufficient inventory (${item.stock} in stock).`,
        400,
      );
    }
  }

  // 3. Place order inside transaction block
  const order = await prisma.$transaction(async (tx) => {
    // Check if address exists
    const address = await tx.address.findFirst({
      where: { id: addressId, userId },
    });
    if (!address) {
      throw new AppError("Delivery shipping address invalid.", 400);
    }

    const initialStatus = paymentMethod === "COD" ? "CONFIRMED" : "PAYMENT_VERIFICATION";
    const initialPaymentStatus = "PENDING";

    // Create Order Record
    const newOrder = await tx.order.create({
      data: {
        userId,
        addressId,
        paymentMethod,
        paymentStatus: initialPaymentStatus,
        orderStatus: initialStatus,
        subtotal: cartData.subtotal,
        shippingCharge: cartData.shippingCharge,
        tax: cartData.tax,
        totalAmount: cartData.total,
        notes,
      },
    });

    // Create OrderItems
    for (const item of cartData.items) {
      await tx.orderItem.create({
        data: {
          orderId: newOrder.id,
          variantId: item.variantId,
          quantity: item.quantity,
          price: item.currentPrice,
        },
      });

      // If COD, decrease stock immediately as the order is pre-confirmed
      if (paymentMethod === "COD") {
        const changed = await tx.inventory.updateMany({
          where: { variantId: item.variantId, quantity: { gte: item.quantity } },
          data: { quantity: { decrement: item.quantity } },
        });
        if (changed.count !== 1)
          throw new AppError(`Stock mismatch on confirmation for variant SKU ${item.sku}`, 400);
      }
    }

    // Create initial timeline logs
    await tx.orderTimeline.create({
      data: {
        orderId: newOrder.id,
        status: "PENDING",
        message: "Order checkout completed successfully.",
      },
    });

    if (paymentMethod === "COD") {
      await tx.orderTimeline.create({
        data: {
          orderId: newOrder.id,
          status: "CONFIRMED",
          message: "Order automatically confirmed for Cash on Delivery.",
        },
      });
    }

    if (paymentMethod === "COD") {
      await tx.order.update({ where: { id: newOrder.id }, data: { inventoryDeducted: true } });
    }
    return newOrder;
  });

  // Clear shopping bag
  await clearCart(userId);

  // Send shopper notifications alerts
  await createNotification(userId, {
    title: "Order Placed",
    message: `Your order #${order.id.slice(0, 8)} has been placed. Payment Method: ${paymentMethod}.`,
    type: "ORDER",
  });

  const fullOrder = await getOrderById(order.id);
  if (fullOrder.paymentMethod === "COD") void sendOrderEmail(fullOrder, "CONFIRMED");
  void alertAdmin(`New order #${order.id.slice(0, 8).toUpperCase()}`, [
    `Customer: ${fullOrder.user?.name || "Customer"} (${fullOrder.user?.email || "no email"})`,
    `Amount: ₹${Number(fullOrder.totalAmount || 0).toFixed(2)}`,
    `Payment: ${fullOrder.paymentMethod}`,
    `Status: ${fullOrder.orderStatus}`,
  ]);
  return fullOrder;
};

/**
 * Service: Update Order Status (manages stock decrements/restorations)
 */
export const updateOrderStatus = async (orderId, newStatus, details = {}) => {
  const { paymentStatus, trackingNumber, notes, adminNotes, paymentVerified = false } = details;

  const order = await getOrderById(orderId);
  const oldStatus = order.orderStatus;
  const fulfillmentStates = ["CONFIRMED", "PROCESSING", "PACKED", "SHIPPED", "DELIVERED"];
  if (
    order.paymentMethod === "UPI" &&
    order.paymentStatus !== "PAID" &&
    !paymentVerified &&
    fulfillmentStates.includes(newStatus)
  ) {
    throw new AppError(
      "UPI payment must be verified before confirming or fulfilling this order.",
      400,
    );
  }

  // Run status flow in a transactional database lock
  const updatedOrder = await prisma.$transaction(async (tx) => {
    const data = {
      orderStatus: newStatus,
      ...(order.paymentMethod === "COD" && newStatus === "DELIVERED"
        ? { paymentStatus: "PAID" }
        : {}),
      ...(paymentStatus && { paymentStatus }),
      ...(trackingNumber && { trackingNumber }),
      ...(notes !== undefined && { notes }),
      ...(adminNotes !== undefined && { adminNotes }),
    };

    // Claim inventory transition with a conditional write so concurrent admin
    // requests cannot decrement or restore the same order twice.
    // The order update itself is applied after inventory bookkeeping below.

    // Create Order Timeline Entry
    await tx.orderTimeline.create({
      data: {
        orderId,
        status: newStatus,
        message: `Order status updated to ${newStatus}.`,
      },
    });

    // 1. INVENTORY: CONFIRMATION TRIGGER (Decrease stock if moving from PENDING/PAYMENT_VERIFICATION to CONFIRMED/PROCESSING)
    const activeStates = ["CONFIRMED", "PROCESSING", "PACKED", "SHIPPED", "DELIVERED"];
    const isActiveNow = activeStates.includes(newStatus);

    if (!order.inventoryDeducted && isActiveNow) {
      const claimed = await tx.order.updateMany({
        where: { id: orderId, inventoryDeducted: false, orderStatus: oldStatus },
        data: { inventoryDeducted: true },
      });
      if (claimed.count !== 1)
        throw new AppError("Order was updated by another request. Refresh and try again.", 409);
      // Decrease stock levels for all variants
      for (const item of order.orderItems) {
        const changed = await tx.inventory.updateMany({
          where: { variantId: item.variantId, quantity: { gte: item.quantity } },
          data: { quantity: { decrement: item.quantity } },
        });
        if (changed.count !== 1)
          throw new AppError(`Insufficient stock to confirm SKU ${item.variant.sku}.`, 400);
      }
    }

    // Persist the stock reservation state in the same transaction.
    // Restore stock only when this order previously deducted it. The
    // conditional claim prevents duplicate cancellation from restoring twice.
    if (newStatus === "CANCELLED" && order.inventoryDeducted) {
      const claimed = await tx.order.updateMany({
        where: { id: orderId, inventoryDeducted: true, orderStatus: oldStatus },
        data: { inventoryDeducted: false },
      });
      if (claimed.count !== 1)
        throw new AppError("Order was updated by another request. Refresh and try again.", 409);
      // Restore stock levels for all variants
      for (const item of order.orderItems) {
        await tx.inventory.update({
          where: { variantId: item.variantId },
          data: { quantity: { increment: item.quantity } },
        });
      }
      data.inventoryDeducted = false;
    }

    return tx.order.update({ where: { id: orderId }, data });
  });

  // Create notifications alert
  await createNotification(order.userId, {
    title: `Order Status: ${newStatus}`,
    message: `Your order #${order.id.slice(0, 8)} is now ${newStatus}.`,
    type: "ORDER",
  });

  const fullOrder = await getOrderById(orderId);
  if (["CONFIRMED", "SHIPPED", "DELIVERED"].includes(newStatus))
    void sendOrderEmail(fullOrder, newStatus);
  return fullOrder;
};

/**
 * Service: Cancel an order (customer-facing)
 */
export const cancelOrder = async (orderId, userId) => {
  const order = await getOrderById(orderId, userId);

  const nonCancellable = ["SHIPPED", "DELIVERED", "CANCELLED", "RETURNED"];
  if (nonCancellable.includes(order.orderStatus)) {
    throw new AppError(`Cannot cancel order in "${order.orderStatus}" state.`, 400);
  }

  return updateOrderStatus(orderId, "CANCELLED");
};

export const submitPaymentProof = async (orderId, userId, { utr, screenshot }) => {
  const order = await getOrderById(orderId, userId);
  if (order.paymentMethod !== "UPI" || order.orderStatus !== "PAYMENT_VERIFICATION")
    throw new AppError("This order is not awaiting UPI verification.", 400);
  if (typeof utr !== "string" || !/^[A-Za-z0-9]{8,30}$/.test(utr.trim()))
    throw new AppError("Enter a valid UTR/reference number.", 400);
  if (
    screenshot &&
    (typeof screenshot !== "string" || screenshot.length > 2048 || !/^https:\/\//i.test(screenshot))
  )
    throw new AppError("Payment screenshot URL is invalid.", 400);
  const updated = await prisma.order.update({
    where: { id: orderId },
    data: {
      paymentUtr: utr.trim(),
      paymentScreenshot: screenshot || null,
      paymentStatus: "VERIFICATION_PENDING",
      orderStatus: "PAYMENT_VERIFICATION",
    },
  });
  void alertAdmin(`Payment proof received for #${orderId.slice(0, 8).toUpperCase()}`, [
    `Customer: ${order.user?.name || "Customer"} (${order.user?.email || "no email"})`,
    `Amount: ₹${Number(order.totalAmount || 0).toFixed(2)}`,
    `UTR: ${utr.trim()}`,
    `Screenshot: ${screenshot || "Not provided"}`,
  ]);
  return updated;
};

export const verifyPayment = async (orderId, approved, reason = "") => {
  const order = await getOrderById(orderId);
  if (
    order.paymentMethod !== "UPI" ||
    order.orderStatus !== "PAYMENT_VERIFICATION" ||
    order.paymentStatus !== "VERIFICATION_PENDING" ||
    !order.paymentUtr
  )
    throw new AppError("Order has no current UPI proof awaiting review.", 400);
  if (approved)
    return updateOrderStatus(orderId, "CONFIRMED", {
      paymentStatus: "PAID",
      paymentVerified: true,
    });
  if (typeof reason !== "string" || !reason.trim())
    throw new AppError("A rejection reason is required.", 400);
  const updated = await prisma.order.update({
    where: { id: orderId },
    data: { paymentStatus: "FAILED", paymentRejectionReason: reason.trim() },
  });
  await createNotification(order.userId, {
    title: "Payment needs attention",
    message: `Payment for order #${order.id.slice(0, 8)} was rejected: ${reason.trim()}`,
    type: "PAYMENT",
  });
  return updated;
};

export default {
  getOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  cancelOrder,
  submitPaymentProof,
  verifyPayment,
};
