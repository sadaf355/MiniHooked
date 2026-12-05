import { API_BASE } from "../config/api";

const BASE_URL = `${API_BASE}/users`;

const getHeaders = () => {
  const token = localStorage.getItem("minihooked_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const UserService = {
  getCustomers: async () => {
    try {
      const response = await fetch(`${BASE_URL}/customers`, { headers: getHeaders() });
      const res = await response.json();
      return res.success ? res.data.customers : [];
    } catch (err) {
      console.error("Failed to load customers:", err);
      return [];
    }
  },

  setCustomerBlockedStatus: async (id, isBlocked) => {
    try {
      const response = await fetch(`${BASE_URL}/customers/${id}/block-status`, {
        method: "PATCH",
        headers: getHeaders(),
        body: JSON.stringify({ isBlocked }),
      });
      const res = await response.json();
      return res.success;
    } catch (err) {
      return false;
    }
  },
};

export default UserService;
