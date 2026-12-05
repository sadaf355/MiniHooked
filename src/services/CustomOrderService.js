import { API_BASE } from "../config/api";
const BASE_URL = `${API_BASE}/custom-requests`;

const getHeaders = () => {
  const token = localStorage.getItem("minihooked_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const mapCustomOrder = (c) => {
  if (!c) return null;
  return {
    id: c.id,
    date: c.createdAt,
    status: c.status?.toLowerCase() || "pending",
    notes: c.adminNotes,
    description: c.description,
    referenceImage: c.referenceImage || "",
    preferredColors: c.preferredColors || [],
    budget: c.budget,
    deadline: c.deadline,
    estimatedPrice: c.estimatedPrice,
    quotedPrice: c.estimatedPrice,
    approved: c.customerApproved,
    estimatedCompletion: c.estimatedCompletion,
    customerApproved: c.customerApproved,
    customerName: c.user?.name || "Customer",
    customerEmail: c.user?.email || "",
  };
};

export const CustomOrderService = {
  getCustomOrders: async () => {
    try {
      const response = await fetch(BASE_URL, { headers: getHeaders() });
      const res = await response.json();
      if (res.success) {
        return (res.data.requests || []).map(mapCustomOrder);
      }
      return [];
    } catch (err) {
      console.error("Failed to load custom orders:", err);
      return [];
    }
  },

  addCustomOrder: async (inquiryData) => {
    try {
      const response = await fetch(BASE_URL, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(inquiryData),
      });
      const res = await response.json();
      if (res.success && res.data.request) {
        return mapCustomOrder(res.data.request);
      }
      return null;
    } catch (err) {
      console.error("Failed to add custom order:", err);
      return null;
    }
  },

  updateCustomOrderStatus: async (orderId, status, notes = null, additionalFields = {}) => {
    try {
      const body = {
        status: status?.toUpperCase(), // enum matching
        adminNotes: notes,
        estimatedPrice: additionalFields.price || additionalFields.estimatedPrice,
        estimatedCompletion: additionalFields.estimatedCompletion,
      };

      const response = await fetch(`${BASE_URL}/${orderId}/status`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify(body),
      });
      const res = await response.json();
      if (res.success && res.data.request) {
        return mapCustomOrder(res.data.request);
      }
      return null;
    } catch (err) {
      console.error("Failed to update custom order status:", err);
      return null;
    }
  },

  customerApproval: async (orderId, approved) => {
    try {
      const response = await fetch(`${BASE_URL}/${orderId}/approval`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ approved }),
      });
      const res = await response.json();
      if (res.success && res.data.request) {
        return mapCustomOrder(res.data.request);
      }
      return null;
    } catch (err) {
      console.error("Failed to update customer approval quote:", err);
      return null;
    }
  },
};

export default CustomOrderService;
