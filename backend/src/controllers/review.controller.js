import ReviewService from "../services/review.service.js";
import { sendSuccess } from "../utils/response.js";

/**
 * Controller: Get reviews lists
 */
export const getReviews = async (req, res, next) => {
  try {
    const result = await ReviewService.getReviews({
      ...req.query,
      isAdmin: req.user?.role === "ADMIN",
    });
    return sendSuccess(res, "Reviews retrieved successfully.", result);
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Add a review
 */
export const addReview = async (req, res, next) => {
  try {
    const review = await ReviewService.addReview(req.user.id, req.body);
    return sendSuccess(res, "Review submitted and pending moderation.", { review }, 201);
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Approve review (ADMIN only)
 */
export const approveReview = async (req, res, next) => {
  try {
    await ReviewService.approveReview(req.params.id);
    return sendSuccess(res, "Review approved successfully.");
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Hide/Reject review (ADMIN only)
 */
export const hideReview = async (req, res, next) => {
  try {
    await ReviewService.hideReview(req.params.id);
    return sendSuccess(res, "Review rejected/hidden successfully.");
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Delete review
 */
export const deleteReview = async (req, res, next) => {
  try {
    const userId = req.user.role === "ADMIN" ? null : req.user.id;
    await ReviewService.deleteReview(req.params.id, userId);
    return sendSuccess(res, "Review deleted successfully.");
  } catch (err) {
    next(err);
  }
};

export default {
  getReviews,
  addReview,
  approveReview,
  hideReview,
  deleteReview,
};
