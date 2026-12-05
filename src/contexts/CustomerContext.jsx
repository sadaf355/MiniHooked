import React, { createContext, useState, useEffect, useContext } from "react";
import { CustomOrderService, OrderService } from "../services";
import { useAuth } from "./AuthContext";

export const CustomerContext = createContext();

export const CustomerProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [customOrders, setCustomOrders] = useState([]);
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load customer custom orders and returns
  useEffect(() => {
    const loadCustomerData = async () => {
      try {
        if (!isAuthenticated) {
          setCustomOrders([]);
          setReturns([]);
          setLoading(false);
          return;
        }
        setLoading(true);
        const customsList = await CustomOrderService.getCustomOrders();
        setCustomOrders(customsList);
        if (user?.role === "ADMIN") {
          const returnsList = await OrderService.getReturns();
          setReturns(returnsList);
        } else setReturns([]);
      } catch (err) {
        console.error("Failed to load customer datasets:", err);
      } finally {
        setLoading(false);
      }
    };
    loadCustomerData();
  }, [isAuthenticated, user?.role]);

  // Custom Order Actions
  const addCustomOrder = async (inquiryData) => {
    try {
      const newCustomOrder = await CustomOrderService.addCustomOrder(inquiryData);
      setCustomOrders((prev) => [newCustomOrder, ...prev]);
      return newCustomOrder;
    } catch (err) {
      console.error("Error creating custom order inquiry:", err);
    }
  };

  const updateCustomOrderStatus = async (orderId, status, notes = null, additionalFields = {}) => {
    try {
      const updated = await CustomOrderService.updateCustomOrderStatus(
        orderId,
        status,
        notes,
        additionalFields,
      );
      setCustomOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      return updated;
    } catch (err) {
      console.error("Error updating custom request status:", err);
    }
  };

  // Returns Actions
  const addReturnRequest = async (orderId, reason, details = "") =>
    OrderService.requestReturn(orderId, reason, details);

  const approveReturnRequest = async (id) => {
    try {
      await OrderService.approveReturn(id);
      setReturns((prev) => prev.map((r) => (r.id === id ? { ...r, status: "approved" } : r)));
    } catch (err) {
      console.error("Error approving return request:", err);
    }
  };

  const rejectReturnRequest = async (id) => {
    try {
      await OrderService.rejectReturn(id);
      setReturns((prev) => prev.map((r) => (r.id === id ? { ...r, status: "rejected" } : r)));
    } catch (err) {
      console.error("Error rejecting return request:", err);
    }
  };

  const customerApproval = async (orderId, approved) => {
    try {
      const updated = await CustomOrderService.customerApproval(orderId, approved);
      setCustomOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      return updated;
    } catch (err) {
      console.error("Error updating quote approval choice:", err);
    }
  };

  return (
    <CustomerContext.Provider
      value={{
        customOrders,
        returns,
        loading,
        addCustomOrder,
        updateCustomOrderStatus,
        customerApproval,
        addReturnRequest,
        approveReturnRequest,
        rejectReturnRequest,
      }}
    >
      {children}
    </CustomerContext.Provider>
  );
};

export const useCustomer = () => {
  const context = useContext(CustomerContext);
  if (!context) {
    throw new Error("useCustomer must be used within a CustomerProvider");
  }
  return context;
};
export default CustomerContext;
