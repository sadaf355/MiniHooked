import prisma from "../config/database.js";
import AppError from "../utils/AppError.js";
import { createNotification } from "./notification.service.js";

export const createReturnRequest = async (orderId, userId, { reason, details }) => {
  const order = await prisma.order.findFirst({ where: { id: orderId, userId } });
  if (!order) throw new AppError("Order not found.", 404);
  if (!["DELIVERED"].includes(order.orderStatus))
    throw new AppError("Order issues can only be reported for delivered orders.", 400);
  const existing = await prisma.orderReturn.findFirst({
    where: { orderId, status: { in: ["PENDING", "APPROVED"] } },
  });
  if (existing) throw new AppError("An issue report already exists for this order.", 409);
  const request = await prisma.orderReturn.create({
    data: { orderId, userId, reason: reason.trim(), details: details?.trim() || null },
  });
  await createNotification(userId, {
    title: "Order issue reported",
    message: `Your message about order #${orderId.slice(0, 8)} was sent.`,
    type: "ORDER",
  });
  return request;
};
export const listReturns = () =>
  prisma.orderReturn.findMany({
    orderBy: { createdAt: "desc" },
    include: { order: true, user: { select: { name: true, email: true } } },
  });
export const updateReturn = async (id, status, adminNotes) => {
  const item = await prisma.orderReturn.findUnique({ where: { id } });
  if (!item) throw new AppError("Order issue report not found.", 404);
  const updated = await prisma.orderReturn.update({
    where: { id },
    data: { status, adminNotes: adminNotes || null },
  });
  const label = status === "APPROVED" ? "resolved" : status === "REJECTED" ? "closed" : status.toLowerCase();
  await createNotification(item.userId, {
    title: `Order issue ${label}`,
    message: `Your issue report for order #${item.orderId.slice(0, 8)} was marked ${label}.`,
    type: "ORDER",
  });
  return updated;
};
