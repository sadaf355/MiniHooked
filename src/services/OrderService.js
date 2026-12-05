import { API_BASE } from "../config/api";
const BASE_URL = `${API_BASE}/orders`;
const RETURNS_URL = `${API_BASE}/returns`;

const getHeaders = () => {
  const token = localStorage.getItem("minihooked_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const mapOrder = (o) => {
  if (!o) return null;
  return {
    id: o.id,
    date: o.createdAt,
    status: o.orderStatus?.toLowerCase() || "pending",
    paymentStatus: o.paymentStatus?.toLowerCase() || "pending",
    paymentMethod: o.paymentMethod,
    customerEmail: o.user?.email || "",
    customerName: o.user?.name || o.address?.fullName || "",
    customerPhone: o.user?.phone || o.address?.phone || "",
    internalNotes: o.adminNotes || "",
    address: o.address || null,
    paymentUtr: o.paymentUtr || "",
    paymentScreenshot: o.paymentScreenshot || "",
    paymentRejectionReason: o.paymentRejectionReason || "",

    trackingNumber: o.trackingNumber,
    subtotal: o.subtotal,
    shipping: o.shippingCharge,
    tax: o.tax,
    total: o.totalAmount,
    notes: o.notes,
    shippingAddress: o.address
      ? {
          name: o.address.fullName,
          phone: o.address.phone,
          house: o.address.house,
          street: o.address.street,
          area: o.address.area,
          city: o.address.city,
          state: o.address.state,
          pincode: o.address.pincode,
          landmark: o.address.landmark,
          country: o.address.country,
        }
      : null,
    items:
      o.orderItems?.map((item) => ({
        product: {
          id: item.variant.productId,
          name: item.variant.product.name,
          price: item.price,
          images: item.variant.product.images?.map((img) => img.imageUrl) || [],
        },
        quantity: item.quantity,
      })) || [],
  };
};

export const OrderService = {
  getOrders: async () => {
    try {
      const response = await fetch(`${BASE_URL}?limit=100`, { headers: getHeaders() });
      const res = await response.json();
      if (res.success) {
        return (res.data.orders || []).map(mapOrder);
      }
      return [];
    } catch (err) {
      console.error("Failed to load orders:", err);
      return [];
    }
  },

  getOrdersByUserId: async (userId) => {
    // Both retrieve lists using the scoped authenticate context
    return OrderService.getOrders();
  },

  getOrderById: async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/${id}`, { headers: getHeaders() });
      const res = await response.json();
      if (res.success && res.data.order) {
        return mapOrder(res.data.order);
      }
      return null;
    } catch (err) {
      console.error(`Failed to load order ${id}:`, err);
      return null;
    }
  },

  addOrder: async (orderData) => {
    try {
      const formatted = {
        addressId: orderData.shippingAddress.id || orderData.shippingAddress,
        paymentMethod: orderData.paymentMethod?.toUpperCase(), // enum matching
        notes: orderData.notes || "",
      };

      const response = await fetch(BASE_URL, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(formatted),
      });
      const res = await response.json();
      if (res.success && res.data.order) {
        return mapOrder(res.data.order);
      }
      throw new Error(res.message);
    } catch (err) {
      console.error("Failed to add order:", err);
      throw err;
    }
  },

  submitPaymentProof: async (orderId, utr, screenshot) => {
    const response = await fetch(`${BASE_URL}/${orderId}/payment-proof`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ utr, screenshot }),
    });
    const res = await response.json();
    if (!response.ok || !res.success)
      throw new Error(res.message || "Could not submit payment proof.");
    return mapOrder(res.data.order);
  },
  updateOrderStatus: async (orderId, status, trackingNumber = null, internalNotes = undefined) => {
    try {
      const body = {
        status: status?.toUpperCase(), // enum matching
        trackingNumber,
        ...(internalNotes !== undefined ? { adminNotes: internalNotes } : {}),
      };

      const response = await fetch(`${BASE_URL}/${orderId}/status`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify(body),
      });
      const res = await response.json();
      if (res.success && res.data.order) {
        return mapOrder(res.data.order);
      }
      return null;
    } catch (err) {
      console.error("Failed to update status:", err);
      return null;
    }
  },

  cancelOrder: async (orderId) => {
    try {
      const response = await fetch(`${BASE_URL}/${orderId}/cancel`, {
        method: "POST",
        headers: getHeaders(),
      });
      const res = await response.json();
      if (res.success && res.data.order) {
        return mapOrder(res.data.order);
      }
      return null;
    } catch (err) {
      console.error("Failed to cancel order:", err);
      return null;
    }
  },

  requestReturn: async (orderId, reason, details = "") => {
    const response = await fetch(`${RETURNS_URL}/orders/${orderId}`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ reason, details }),
    });
    const res = await response.json();
    if (!response.ok || !res.success)
      throw new Error(res.message || "Could not send your message.");
    return res.data.returnRequest;
  },

  // Order issue reports
  getReturns: async () => {
    try {
      const response = await fetch(RETURNS_URL, { headers: getHeaders() });
      const res = await response.json();
      if (res.success) {
        return (res.data.returns || []).map((r) => ({
          ...r,
          status: String(r.status || "pending").toLowerCase(),
          customerName: r.user?.name || "Customer",
          customerEmail: r.user?.email || "",
          date: r.createdAt,
          orderId: r.orderId,
        }));
      }
      return [];
    } catch (err) {
      console.error("Failed to load order issues:", err);
      return [];
    }
  },

  approveReturn: async (id) => {
    try {
      const response = await fetch(`${RETURNS_URL}/${id}/approve`, {
        method: "PUT",
        headers: getHeaders(),
      });
      const res = await response.json();
      return { success: res.success };
    } catch (err) {
      console.error(`Failed to mark order issue ${id} resolved:`, err);
      return { success: false };
    }
  },

  rejectReturn: async (id) => {
    try {
      const response = await fetch(`${RETURNS_URL}/${id}/reject`, {
        method: "PUT",
        headers: getHeaders(),
      });
      const res = await response.json();
      return { success: res.success };
    } catch (err) {
      console.error(`Failed to close order issue ${id}:`, err);
      return { success: false };
    }
  },
};

export default OrderService;
