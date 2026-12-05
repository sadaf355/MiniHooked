import NotificationService from "../services/notification.service.js";
import { sendSuccess } from "../utils/response.js";

/**
 * Controller: Get logged user alerts
 */
export const getNotifications = async (req, res, next) => {
  try {
    const notifications = await NotificationService.getNotifications(req.user.id);
    return sendSuccess(res, "Notifications retrieved successfully.", { notifications });
  } catch (err) {
    next(err);
  }
};

/**
 * Controller: Mark alert as read
 */
export const markAsRead = async (req, res, next) => {
  try {
    const notification = await NotificationService.markAsRead(req.params.id, req.user.id);
    return sendSuccess(res, "Notification marked as read.", { notification });
  } catch (err) {
    next(err);
  }
};

export default {
  getNotifications,
  markAsRead,
};
