import { API_BASE } from "../config/api";
const BASE_URL = `${API_BASE}/contact-messages`;

const getHeaders = () => {
  const token = localStorage.getItem("minihooked_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const ContactService = {
  sendMessage: async (data) => {
    try {
      const response = await fetch(BASE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const res = await response.json();
      return res;
    } catch (err) {
      console.error("Failed to send contact message:", err);
      return { success: false, message: err.message };
    }
  },

  getMessages: async () => {
    try {
      const response = await fetch(BASE_URL, { headers: getHeaders() });
      const res = await response.json();
      if (res.success) {
        return res.data.messages || [];
      }
      return [];
    } catch (err) {
      console.error("Failed to fetch contact messages:", err);
      return [];
    }
  },

  markAsRead: async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/${id}/read`, {
        method: "PUT",
        headers: getHeaders(),
      });
      const res = await response.json();
      return res.success;
    } catch (err) {
      console.error("Failed to mark message as read:", err);
      return false;
    }
  },

  deleteMessage: async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/${id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });
      const res = await response.json();
      return res.success;
    } catch (err) {
      console.error("Failed to delete message:", err);
      return false;
    }
  },
};

export default ContactService;
