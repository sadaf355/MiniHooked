import { API_BASE } from "../config/api";
const BASE_URL = `${API_BASE}/settings`;

const getHeaders = () => {
  const token = localStorage.getItem("minihooked_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const SettingsService = {
  getSettings: async () => {
    try {
      const response = await fetch(BASE_URL);
      const res = await response.json();
      if (res.success && res.data.settings) {
        return res.data.settings;
      }
      return null;
    } catch (err) {
      console.error("Failed to load store settings:", err);
      return null;
    }
  },

  updateSettings: async (settingsData) => {
    try {
      const response = await fetch(BASE_URL, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify(settingsData),
      });
      const res = await response.json();
      if (res.success && res.data.settings) {
        return res.data.settings;
      }
      return null;
    } catch (err) {
      console.error("Failed to update store settings:", err);
      return null;
    }
  },
};

export default SettingsService;
