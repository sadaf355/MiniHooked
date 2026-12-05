import AnalyticsService from "../services/analytics.service.js";
import { sendSuccess } from "../utils/response.js";

/**
 * Controller: Get dashboard statistics (ADMIN only)
 */
export const getAdminAnalytics = async (req, res, next) => {
  try {
    const stats = await AnalyticsService.getAdminAnalytics();
    return sendSuccess(res, "Dashboard analytics retrieved successfully.", stats);
  } catch (err) {
    next(err);
  }
};

export default {
  getAdminAnalytics,
};
