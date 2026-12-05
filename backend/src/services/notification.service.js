import prisma from "../config/database.js";
import AppError from "../utils/AppError.js";

/**
 * Service: Load shopper notifications alerts (newest first)
 */
export const getNotifications = async (userId) => {
  return prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
};

/**
 * Service: Create a notification alert
 */
export const createNotification = async (userId, notificationData) => {
  const { title, message, type } = notificationData;

  const settings = await prisma.storeSetting.findFirst({ select: { storeName: true } });
  const storeName = settings?.storeName || "Store";
  return prisma.notification.create({
    data: {
      userId,
      title,
      message: `${storeName}: ${message}`,
      type: type || "SYSTEM",
    },
  });
};

/**
 * Service: Set alert status as read
 */
export const markAsRead = async (id, userId) => {
  const notification = await prisma.notification.findFirst({
    where: { id, userId },
  });

  if (!notification) {
    throw new AppError("Notification alert not found.", 404);
  }

  return prisma.notification.update({
    where: { id },
    data: { isRead: true },
  });
};

export default {
  getNotifications,
  createNotification,
  markAsRead,
};
