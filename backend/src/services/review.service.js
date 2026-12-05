import prisma from "../config/database.js";
import AppError from "../utils/AppError.js";
import { createNotification } from "./notification.service.js";

/**
 * Helper: Recalculate averageRating and reviewCount for a product
 */
const recalculateProductRating = async (productId) => {
  const reviews = await prisma.review.findMany({
    where: {
      productId,
      status: "APPROVED",
      deletedAt: null,
    },
  });

  const reviewCount = reviews.length;
  const averageRating =
    reviewCount > 0
      ? parseFloat((reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount).toFixed(1))
      : 0.0;

  await prisma.product.update({
    where: { id: productId },
    data: {
      averageRating,
      reviewCount,
    },
  });
};

/**
 * Service: Load reviews (supports pagination and filtering)
 */
export const getReviews = async (filters = {}) => {
  const { productId, status, isAdmin = false, page = 1, limit = 100 } = filters;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const take = parseInt(limit);

  const where = { deletedAt: null };

  if (productId) {
    where.productId = productId;
  }
  if (isAdmin) {
    if (status && status !== "ALL") {
      where.status = status;
    }
  } else {
    where.status = "APPROVED";
  }

  const [total, reviews] = await prisma.$transaction([
    prisma.review.count({ where }),
    prisma.review.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: { id: true, name: true, profileImage: true },
        },
        product: {
          select: { id: true, name: true },
        },
      },
    }),
  ]);

  return {
    total,
    page: parseInt(page),
    limit: parseInt(limit),
    totalPages: Math.ceil(total / limit),
    reviews,
  };
};

/**
 * Service: Post review (Defaults to PENDING status for moderation)
 */
export const addReview = async (userId, reviewData) => {
  const { productId, rating, review, comment } = reviewData;
  const reviewText = review || comment || "";

  if (!productId) {
    throw new AppError("Product ID is required to submit a review.", 400);
  }

  const ratingVal = parseInt(rating);
  if (ratingVal < 1 || ratingVal > 5) {
    throw new AppError("Review rating must be between 1 and 5.", 400);
  }

  // Create review (Defaults to PENDING status for moderation)
  const newReview = await prisma.review.create({
    data: {
      userId,
      productId,
      rating: ratingVal,
      review: reviewText,
      status: "PENDING",
    },
  });

  return newReview;
};

/**
 * Service: Update user review
 */
export const updateReview = async (id, userId, reviewData) => {
  const { rating, review } = reviewData;

  const existing = await prisma.review.findFirst({
    where: { id, userId, deletedAt: null },
  });

  if (!existing) {
    throw new AppError("Review not found or unauthorized.", 404);
  }

  const ratingVal = parseInt(rating);
  if (ratingVal < 1 || ratingVal > 5) {
    throw new AppError("Review rating must be between 1 and 5.", 400);
  }

  const updated = await prisma.review.update({
    where: { id },
    data: {
      rating: ratingVal,
      review,
      status: "PENDING", // Re-moderate on edit
    },
  });

  // Recalculate just in case it was previously approved
  await recalculateProductRating(existing.productId);

  return updated;
};

/**
 * Service: Delete review (Customer/Admin scope helper)
 */
export const deleteReview = async (id, userId = null) => {
  const where = { id, deletedAt: null };
  if (userId) {
    where.userId = userId;
  }

  const existing = await prisma.review.findFirst({ where });
  if (!existing) {
    throw new AppError("Review not found or unauthorized.", 404);
  }

  await prisma.review.update({
    where: { id },
    data: { deletedAt: new Date() },
  });

  // Recompute score
  await recalculateProductRating(existing.productId);

  return true;
};

/**
 * Service: Moderate Review Approval (ADMIN only)
 */
export const approveReview = async (id) => {
  const review = await prisma.review.findFirst({
    where: { id, deletedAt: null },
  });

  if (!review) {
    throw new AppError("Review not found.", 404);
  }

  await prisma.review.update({
    where: { id },
    data: { status: "APPROVED" },
  });

  // Aggregate ratings
  await recalculateProductRating(review.productId);

  // Notify reviewer
  await createNotification(review.userId, {
    title: "Review Approved",
    message:
      "Thank you! Your product review has been approved and is now visible to other shoppers.",
    type: "SYSTEM",
  });

  return true;
};

/**
 * Service: Reject/Hide Review (ADMIN only)
 */
export const hideReview = async (id) => {
  const review = await prisma.review.findFirst({
    where: { id, deletedAt: null },
  });

  if (!review) {
    throw new AppError("Review not found.", 404);
  }

  await prisma.review.update({
    where: { id },
    data: { status: "REJECTED" },
  });

  // Re-aggregate ratings
  await recalculateProductRating(review.productId);

  return true;
};

export default {
  getReviews,
  addReview,
  updateReview,
  deleteReview,
  approveReview,
  hideReview,
};
