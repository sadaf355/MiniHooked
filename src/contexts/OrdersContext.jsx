import React, { createContext, useState, useEffect, useContext } from "react";
import { OrderService } from "../services";
import { useAuth } from "./AuthContext";

export const OrdersContext = createContext();

export const OrdersProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load orders asynchronously
  useEffect(() => {
    const loadOrders = async () => {
      if (!isAuthenticated) {
        setOrders([]);
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const data = await OrderService.getOrders();
        setOrders(data);
      } catch (err) {
        console.error("Failed to load orders:", err);
      } finally {
        setLoading(false);
      }
    };
    loadOrders();
  }, [isAuthenticated]);

  const addOrder = async (orderData) => {
    try {
      const newOrder = await OrderService.addOrder(orderData);
      setOrders((prev) => [newOrder, ...prev]);
      return newOrder;
    } catch (err) {
      console.error("Error creating order:", err);
    }
  };

  const updateOrderStatus = async (
    orderId,
    status,
    trackingNumber = null,
    internalNotes = undefined,
  ) => {
    try {
      const updated = await OrderService.updateOrderStatus(
        orderId,
        status,
        trackingNumber,
        internalNotes,
      );
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      return updated;
    } catch (err) {
      console.error("Error updating order status:", err);
    }
  };

  // Helper Selectors
  // The backend scopes this list to the authenticated account; do not re-filter by an omitted userId.
  const getOrdersByUserId = () => orders;
  const getOrderById = (id) => orders.find((o) => o.id === id);

  return (
    <OrdersContext.Provider
      value={{
        orders,
        loading,
        addOrder,
        updateOrderStatus,
        getOrdersByUserId,
        getOrderById,
      }}
    >
      {children}
    </OrdersContext.Provider>
  );
};

export const useOrders = () => {
  const context = useContext(OrdersContext);
  if (!context) {
    throw new Error("useOrders must be used within an OrdersProvider");
  }
  return context;
};
export default OrdersContext;
