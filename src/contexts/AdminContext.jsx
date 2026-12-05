import React, { createContext, useState, useEffect, useContext } from "react";
import { NotificationService } from "../services";
import { useAuth } from "./AuthContext";

export const AdminContext = createContext();

export const AdminProvider = ({ children }) => {
  const { isAuthenticated, isAdmin } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load administrative notifications only for authenticated admin sessions
  useEffect(() => {
    if (!isAuthenticated || !isAdmin) {
      setNotifications([]);
      setLoading(false);
      return;
    }

    const loadNotifications = async () => {
      try {
        setLoading(true);
        const data = await NotificationService.getNotifications();
        setNotifications(data);
      } catch (err) {
        console.error("Failed to load notifications:", err);
      } finally {
        setLoading(false);
      }
    };
    loadNotifications();
  }, [isAuthenticated, isAdmin]);

  const addNotification = async (message, type) => {
    try {
      const newNotif = await NotificationService.addNotification(message, type);
      setNotifications((prev) => [newNotif, ...prev]);
      return newNotif;
    } catch (err) {
      console.error("Error adding notification:", err);
    }
  };

  const markNotificationAsRead = async (id) => {
    try {
      await NotificationService.markAsRead(id);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    } catch (err) {
      console.error("Error marking notification read:", err);
    }
  };

  return (
    <AdminContext.Provider
      value={{
        notifications,
        loading,
        addNotification,
        markNotificationAsRead,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error("useAdmin must be used within an AdminProvider");
  }
  return context;
};
export default AdminContext;
