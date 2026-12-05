import { API_BASE } from "../config/api";
const BASE_URL = `${API_BASE}/notifications`;

const getHeaders = () => {
  const token = localStorage.getItem("minihooked_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const mapNotification = (n) => {
  if (!n) return null;
  return {
    id: n.id,
    message: n.message,
    type: n.type?.toLowerCase() || "system",
    date: n.createdAt,
    read: n.isRead,
  };
};

export const NotificationService = {
  getNotifications: async () => {
    try {
      const response = await fetch(BASE_URL, { headers: getHeaders() });
      const res = await response.json();
      if (res.success) {
        return (res.data.notifications || []).map(mapNotification);
      }
      return [];
    } catch (err) {
      console.error("Failed to load notifications:", err);
      return [];
    }
  },

  addNotification: async (message, type) => {
    // Notifications are automatically triggered on the backend
    return {
      id: `local-${Date.now()}`,
      message,
      type,
      date: new Date().toISOString(),
      read: false,
    };
  },

  markAsRead: async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/${id}/read`, {
        method: "PUT",
        headers: getHeaders(),
      });
      const res = await response.json();
      return { success: res.success };
    } catch (err) {
      console.error(`Failed to mark notification ${id} as read:`, err);
      return { success: false };
    }
  },
};

export default NotificationService;
