import prisma from "../config/database.js";
import AppError from "../utils/AppError.js";
import { addCartItem } from "./cart.service.js";
import { createNotification } from "./notification.service.js";
import { alertAdmin } from "./outboundNotifications.service.js";

/**
 * Service: Load custom requests listings
 */
export const getCustomRequests = async (filters = {}, userId = null) => {
  const { page = 1, limit = 10, status } = filters;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const take = parseInt(limit);

  const where = {};
  if (userId) {
    where.userId = userId;
  }
  if (status) {
    where.status = status;
  }

  const [total, requests] = await prisma.$transaction([
    prisma.customOrderRequest.count({ where }),
    prisma.customOrderRequest.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    }),
  ]);

  return {
    total,
    page: parseInt(page),
    limit: parseInt(limit),
    totalPages: Math.ceil(total / limit),
    requests,
  };
};

/**
 * Service: Submit new custom request
 */
export const addCustomRequest = async (userId, requestData) => {
  const {
    description,
    preferredColors,
    yarnColors,
    budget,
    deadline,
    productType,
    referenceImage,
  } = requestData;

  const rawColors = preferredColors || yarnColors || [];
  const colorsArray = Array.isArray(rawColors)
    ? rawColors
    : typeof rawColors === "string"
      ? rawColors.split(",").map((c) => c.trim())
      : [];

  let deadlineDate = deadline
    ? new Date(deadline)
    : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  if (isNaN(deadlineDate.getTime())) {
    deadlineDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  }

  const budgetNum = parseFloat(budget) || 50.0;
  const descText =
    description || (productType ? `Custom ${productType} request` : "Custom crochet request");

  const request = await prisma.customOrderRequest.create({
    data: {
      userId,
      referenceImage: referenceImage?.trim() || null,
      description: descText,
      preferredColors: colorsArray,
      budget: budgetNum,
      deadline: deadlineDate,
      status: "PENDING",
    },
    include: { user: { select: { name: true, email: true } } },
  });
  void alertAdmin("New custom order request", [
    `Customer: ${request.user?.name || "Customer"} (${request.user?.email || "no email"})`,
    `Budget: ₹${Number(request.budget).toFixed(2)}`,
    `Description: ${request.description}`,
  ]);
  return request;
};

/**
 * Service: Review and quote custom request (ADMIN only)
 */
export const updateCustomRequestStatus = async (id, statusData) => {
  const { status, estimatedPrice, estimatedCompletion, adminNotes } = statusData;

  const request = await prisma.customOrderRequest.findUnique({
    where: { id },
  });

  if (!request) {
    throw new AppError("Custom order request not found.", 404);
  }

  const updateData = {
    status,
    adminNotes,
    ...(estimatedPrice && { estimatedPrice: parseFloat(estimatedPrice) }),
    ...(estimatedCompletion && { estimatedCompletion: new Date(estimatedCompletion) }),
  };

  if (status === "ACCEPTED") {
    updateData.adminAssignedDate = new Date();
  } else if (status === "COMPLETED") {
    updateData.completedDate = new Date();
  }

  const updatedRequest = await prisma.customOrderRequest.update({
    where: { id },
    data: updateData,
  });

  // Notify customer
  await createNotification(request.userId, {
    title: `Custom Request: ${status}`,
    message: `Admin updated your custom request to ${status}. Details: ${adminNotes || "None"}`,
    type: "CUSTOM_ORDER",
  });

  return updatedRequest;
};

/**
 * Service: Customer approves/rejects estimated quote (sets cart item conversion if approved)
 */
export const customerApproval = async (id, userId, approved) => {
  const request = await prisma.customOrderRequest.findFirst({
    where: { id, userId },
  });

  if (!request) {
    throw new AppError("Custom request not found.", 404);
  }

  if (request.status !== "ACCEPTED") {
    throw new AppError("No active quote proposal found to approve.", 400);
  }

  if (approved) {
    // 1. Transaction to update Request status + convert to a Product variant + CartItem
    await prisma.$transaction(async (tx) => {
      // Find "Custom Orders" category
      let category = await tx.category.findUnique({
        where: { slug: "custom-orders" },
      });

      if (!category) {
        // Create custom order category fallback
        category = await tx.category.create({
          data: {
            name: "Custom Orders",
            slug: "custom-orders",
            image: "",
            description: "Custom orders category.",
          },
        });
      }

      // Create Custom Product
      const product = await tx.product.create({
        data: {
          categoryId: category.id,
          name: `Custom Crochet Request #${id.slice(0, 8)}`,
          slug: `custom-${id.slice(0, 8)}`,
          description: request.description,
          material: "Handcrafted Yarn",
          status: "ACTIVE",
          searchKeywords: ["custom", "order", "request"],
        },
      });

      // Create ProductVariant matching the quote price
      const variant = await tx.productVariant.create({
        data: {
          productId: product.id,
          color: request.preferredColors[0] || "Custom",
          size: "Custom Size",
          price: request.estimatedPrice || request.budget,
          sku: `CUST-${id.slice(0, 8).toUpperCase()}`,
        },
      });

      // Create inventory slot
      await tx.inventory.create({
        data: {
          variantId: variant.id,
          quantity: 1,
        },
      });

      // Update custom request
      await tx.customOrderRequest.update({
        where: { id },
        data: {
          customerApproved: true,
          status: "READY_FOR_CHECKOUT",
        },
      });

      // Add to user cart
      let cart = await tx.cart.findUnique({ where: { userId } });
      if (!cart) {
        cart = await tx.cart.create({ data: { userId } });
      }

      await tx.cartItem.create({
        data: {
          cartId: cart.id,
          variantId: variant.id,
          quantity: 1,
          priceAtAdded: variant.price,
        },
      });
    });

    // Notify customer
    await createNotification(userId, {
      title: "Quote Approved",
      message: "Quote approved successfully! The custom item has been added to your shopping bag.",
      type: "CUSTOM_ORDER",
    });
  } else {
    // Reject Quote
    await prisma.customOrderRequest.update({
      where: { id },
      data: {
        customerApproved: false,
        status: "REJECTED",
      },
    });

    await createNotification(userId, {
      title: "Quote Declined",
      message: "You have declined the quote proposal. The request is now closed.",
      type: "CUSTOM_ORDER",
    });
  }

  return prisma.customOrderRequest.findUnique({
    where: { id },
    include: {
      user: {
        select: { id: true, name: true, email: true },
      },
    },
  });
};

export default {
  getCustomRequests,
  addCustomRequest,
  updateCustomRequestStatus,
  customerApproval,
};
