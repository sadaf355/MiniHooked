import prisma from "../config/database.js";
import AppError from "../utils/AppError.js";

/**
 * Service: List all real customer accounts (role=CUSTOMER) with their
 * actual order count, total spend, and wishlist size - no fabricated data.
 */
export const getCustomers = async () => {
  const customers = await prisma.user.findMany({
    where: { role: "CUSTOMER", deletedAt: null },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      profileImage: true,
      isBlocked: true,
      createdAt: true,
      orders: {
        where: { orderStatus: { not: "CANCELLED" } },
        select: { totalAmount: true },
      },
      wishlist: {
        select: {
          wishlistItems: { select: { id: true } },
        },
      },
      _count: {
        select: { orders: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return customers.map((c) => ({
    id: c.id,
    name: c.name,
    email: c.email,
    phone: c.phone,
    avatar: c.profileImage,
    status: c.isBlocked ? "blocked" : "active",
    joinedDate: c.createdAt,
    ordersCount: c._count.orders,
    totalSpend: c.orders.reduce((sum, o) => sum + o.totalAmount, 0),
    wishlistCount: c.wishlist?.wishlistItems.length || 0,
  }));
};

/**
 * Service: Block or unblock a customer account (admin action).
 */
export const setCustomerBlockedStatus = async (id, isBlocked) => {
  const user = await prisma.user.findFirst({ where: { id, role: "CUSTOMER", deletedAt: null } });
  if (!user) {
    throw new AppError("Customer not found.", 404);
  }
  return prisma.user.update({ where: { id }, data: { isBlocked } });
};

export default { getCustomers, setCustomerBlockedStatus };
