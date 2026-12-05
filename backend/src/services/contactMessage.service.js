import prisma from "../config/database.js";
import AppError from "../utils/AppError.js";

export const createMessage = async (data) => {
  const { name, email, message } = data;
  if (!name || !email || !message) {
    throw new AppError("Name, email, and message are required.", 400);
  }

  return prisma.contactMessage.create({
    data: {
      name,
      email,
      message,
      isRead: false,
    },
  });
};

export const getMessages = async () => {
  return prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
  });
};

export const markAsRead = async (id) => {
  const existing = await prisma.contactMessage.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError("Contact message not found.", 404);
  }

  return prisma.contactMessage.update({
    where: { id },
    data: { isRead: true },
  });
};

export const deleteMessage = async (id) => {
  const existing = await prisma.contactMessage.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError("Contact message not found.", 404);
  }

  await prisma.contactMessage.delete({
    where: { id },
  });
  return true;
};

export default {
  createMessage,
  getMessages,
  markAsRead,
  deleteMessage,
};
