import prisma from "../config/database.js";

/**
 * Service: Aggregate analytics and dashboard statistics (ADMIN only)
 */
export const getAdminAnalytics = async () => {
  // 1. Total Revenue (sum of totalAmount for active orders)
  const revenueAgg = await prisma.order.aggregate({
    where: {
      orderStatus: { in: ["CONFIRMED", "PROCESSING", "PACKED", "SHIPPED", "DELIVERED"] },
      paymentStatus: "PAID",
    },
    _sum: { totalAmount: true },
  });
  const revenue = revenueAgg._sum.totalAmount || 0;

  // 2. Order status summaries counts
  const pendingOrders = await prisma.order.count({
    where: { orderStatus: { in: ["PENDING", "PAYMENT_VERIFICATION"] } },
  });
  const completedOrders = await prisma.order.count({ where: { orderStatus: "DELIVERED" } });
  const cancelledOrders = await prisma.order.count({ where: { orderStatus: "CANCELLED" } });

  // 3. New customers registered this current month
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const newCustomers = await prisma.user.count({
    where: {
      role: "CUSTOMER",
      deletedAt: null,
      createdAt: { gte: startOfMonth },
    },
  });

  // 4. Low stock inventories checks (where quantity <= lowStockThreshold)
  const allInventories = await prisma.inventory.findMany({
    include: {
      variant: {
        include: { product: true },
      },
    },
  });

  const lowStockAlerts = allInventories
    .filter((inv) => inv.quantity <= inv.lowStockThreshold)
    .map((inv) => ({
      variantId: inv.variantId,
      sku: inv.variant.sku,
      name: inv.variant.product.name,
      color: inv.variant.color,
      size: inv.variant.size,
      quantity: inv.quantity,
      threshold: inv.lowStockThreshold,
    }));

  // 5. Pending custom stitch requests
  const pendingCustomRequests = await prisma.customOrderRequest.count({
    where: { status: "PENDING" },
  });

  // 6. Top-selling products
  const orderItems = await prisma.orderItem.findMany({
    where: {
      order: { orderStatus: { in: ["CONFIRMED", "PROCESSING", "PACKED", "SHIPPED", "DELIVERED"] } },
    },
    include: {
      variant: {
        include: { product: true },
      },
    },
  });

  const salesMap = {};
  for (const item of orderItems) {
    const name = item.variant.product.name;
    salesMap[name] = (salesMap[name] || 0) + item.quantity;
  }

  const topProducts = Object.entries(salesMap)
    .map(([name, sales]) => ({ name, sales }))
    .sort((a, b) => b.sales - a.sales)
    .slice(0, 5);

  // 7. Monthly sales coordinates (current year)
  const currentYear = new Date().getFullYear();
  const startOfYear = new Date(currentYear, 0, 1);

  const yearOrders = await prisma.order.findMany({
    where: {
      createdAt: { gte: startOfYear },
      orderStatus: { in: ["CONFIRMED", "PROCESSING", "PACKED", "SHIPPED", "DELIVERED"] },
      paymentStatus: "PAID",
    },
    select: { totalAmount: true, createdAt: true },
  });

  const monthlySales = Array(12)
    .fill(0)
    .map((_, i) => ({
      month: new Date(currentYear, i).toLocaleString("default", { month: "short" }),
      sales: 0,
    }));

  for (const order of yearOrders) {
    const month = new Date(order.createdAt).getMonth();
    monthlySales[month].sales += order.totalAmount;
  }

  return {
    revenue: parseFloat(revenue.toFixed(2)),
    monthlySales,
    topProducts,
    pendingOrders,
    completedOrders,
    cancelledOrders,
    newCustomers,
    inventoryAlerts: lowStockAlerts,
    pendingCustomRequests,
  };
};

export default {
  getAdminAnalytics,
};
