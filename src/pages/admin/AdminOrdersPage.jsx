import React, { useState, useMemo } from "react";
import { useOrders, useNotification } from "../../hooks";
import { Badge, Button, Dropdown, Modal, Input } from "../../components";
import { FiEye, FiEdit3, FiSearch, FiCalendar, FiArrowDown, FiPhone, FiCopy } from "react-icons/fi";
import {
  formatPrice,
  formatDate,
  phoneHref,
  buildOrderSummaryText,
  copyTextToClipboard,
} from "../../utils/formatters";
import { cn } from "../../utils/cn";
import { API_BASE } from "../../config/api";

export const AdminOrdersPage = () => {
  const { orders, updateOrderStatus } = useOrders();
  const { showSuccess, showError } = useNotification();

  // Search/Filters states
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");

  // Modals state
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);

  // Form Fields
  const [statusVal, setStatusVal] = useState("processing");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [internalNotes, setInternalNotes] = useState("");

  const handleOpenStatus = (e, order) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedOrder(order);
    setStatusVal(order.status);
    setTrackingNumber(order.trackingNumber || "");
    setInternalNotes(order.internalNotes || "");
    setIsStatusModalOpen(true);
  };

  const handleOpenDetails = (e, order) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedOrder(order);
    setIsDetailsOpen(true);
  };

  const handleStatusSubmit = (e) => {
    e.preventDefault();
    if (!selectedOrder) return;

    updateOrderStatus(selectedOrder.id, statusVal, trackingNumber || null, internalNotes).then(
      (result) => {
        if (!result) {
          showError("Could not update this order. Please retry.");
          return;
        }
        showSuccess(`Order #${selectedOrder.id.slice(0, 8)} updated.`);
        setIsStatusModalOpen(false);
      },
    );
  };

  // Stats calculation
  const stats = useMemo(() => {
    const total = orders.length;
    const pending = orders.filter((o) =>
      ["pending", "payment_verification", "processing"].includes(o.status),
    ).length;
    const shipped = orders.filter((o) => o.status === "shipped").length;
    const delivered = orders.filter(
      (o) => o.status === "completed" || o.status === "delivered",
    ).length;
    const cancelled = orders.filter((o) => o.status === "cancelled").length;
    return { total, pending, shipped, delivered, cancelled };
  }, [orders]);

  // Filtering
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const shippingName = o.shippingAddress?.name || "";
      const matchesSearch =
        o.id.toLowerCase().includes(search.toLowerCase()) ||
        shippingName.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        o.status.toLowerCase() === statusFilter.toLowerCase() ||
        (statusFilter === "delivered" && o.status === "completed");

      const matchesPayment = paymentFilter === "all" || o.paymentStatus === paymentFilter;
      const ageDays = (Date.now() - new Date(o.date).getTime()) / 86400000;
      const matchesDate =
        dateFilter === "all" ||
        (dateFilter === "7" && ageDays <= 7) ||
        (dateFilter === "30" && ageDays <= 30);
      return matchesSearch && matchesStatus && matchesPayment && matchesDate;
    });
  }, [orders, search, statusFilter, paymentFilter, dateFilter]);

  const getStatusBadge = (status) => {
    const lower = status.toLowerCase();
    if (lower === "completed" || lower === "delivered")
      return (
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-walnut text-ivory border border-walnut dark:bg-[#483220] dark:text-[#f5ebdd]">
          Delivered
        </span>
      );
    if (lower === "shipped")
      return (
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blush-soft text-cherry-deep border border-cherry/25 dark:bg-dark-bg dark:text-[#f27a8b]">
          Shipped
        </span>
      );
    if (lower === "confirmed")
      return (
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blush-soft text-walnut border border-walnut/20 dark:bg-dark-bg dark:text-[#f5ebdd]">
          Confirmed
        </span>
      );
    if (lower === "packed")
      return (
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blush text-walnut border border-walnut/20 dark:bg-dark-bg dark:text-blush">
          Packed
        </span>
      );
    if (lower === "processing")
      return (
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-oat text-walnut border border-walnut/20 dark:bg-dark-bg dark:text-oat">
          Processing
        </span>
      );
    if (lower === "payment_verification")
      return (
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-oat text-walnut border border-walnut/20 dark:bg-dark-bg dark:text-oat">
          Payment verification
        </span>
      );
    if (lower === "pending")
      return (
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blush text-cherry-deep border border-cherry/25 dark:bg-dark-bg dark:text-[#f27a8b]">
          Pending
        </span>
      );
    return (
      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-bg-soft text-light-text-muted border border-light-border dark:bg-dark-bg">
        Cancelled
      </span>
    );
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-8 space-y-8 text-left min-w-0">
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-light-border pb-6 dark:border-dark-border">
        <div>
          <h1 className="text-3xl font-serif font-semibold text-light-text-main flex items-center gap-2">
            Orders
            {orders.filter((o) => ["pending", "payment_verification"].includes(o.status)).length >
              0 && (
              <span className="rounded-full bg-blush text-primary dark:bg-dark-surface dark:text-blush text-xs px-2.5 py-1 font-sans">
                New ·{" "}
                {
                  orders.filter((o) => ["pending", "payment_verification"].includes(o.status))
                    .length
                }
              </span>
            )}
          </h1>
          <p className="text-xs text-light-text-muted mt-1">View and manage all customer orders.</p>
        </div>
        <Button
          onClick={() => {
            const rows = [
              [
                "Order ID",
                "Customer",
                "Email",
                "Date",
                "Total",
                "Payment",
                "Payment Status",
                "Order Status",
                "Tracking",
              ],
              ...filteredOrders.map((o) => [
                o.id,
                o.customerName,
                o.customerEmail,
                o.date,
                o.total,
                o.paymentMethod,
                o.paymentStatus,
                o.status,
                o.trackingNumber || "",
              ]),
            ];
            const csv = rows
              .map((row) => row.map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`).join(","))
              .join("\n");
            const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
            const a = document.createElement("a");
            a.href = url;
            a.download = "orders.csv";
            a.click();
            URL.revokeObjectURL(url);
          }}
          variant="primary"
          iconRight={<FiArrowDown />}
          className="min-h-11 bg-primary hover:bg-primary-hover border-primary text-xs font-bold uppercase tracking-wider rounded-full px-6 shadow-xs whitespace-nowrap"
        >
          Export Orders
        </Button>
      </div>

      {/* 5 Stats Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6">
        <div className="p-4 border border-light-border bg-bg-soft/60 rounded-2xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex flex-col justify-between">
          <span className="text-[10px] text-light-text-muted font-bold uppercase tracking-wider">
            Total Orders
          </span>
          <span className="text-xl font-bold text-light-text-main font-serif mt-1">
            {stats.total}
          </span>
          <span className="text-xs text-light-text-muted block mt-0.5">All time orders</span>
        </div>
        <div className="p-4 border border-light-border bg-bg-soft/60 rounded-2xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex flex-col justify-between">
          <span className="text-[10px] text-light-text-muted font-bold uppercase tracking-wider">
            Pending
          </span>
          <span className="text-xl font-bold text-light-text-main font-serif mt-1">
            {stats.pending}
          </span>
          <span className="text-xs text-primary dark:text-blush font-semibold block mt-0.5">
            Awaiting processing
          </span>
        </div>
        <div className="p-4 border border-light-border bg-bg-soft/60 rounded-2xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex flex-col justify-between">
          <span className="text-[10px] text-light-text-muted font-bold uppercase tracking-wider">
            Shipped
          </span>
          <span className="text-xl font-bold text-light-text-main font-serif mt-1">
            {stats.shipped}
          </span>
          <span className="text-xs text-light-text-muted font-semibold block mt-0.5">In transit</span>
        </div>
        <div className="p-4 border border-light-border bg-bg-soft/60 rounded-2xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex flex-col justify-between">
          <span className="text-[10px] text-light-text-muted font-bold uppercase tracking-wider">
            Delivered
          </span>
          <span className="text-xl font-bold text-light-text-main font-serif mt-1">
            {stats.delivered}
          </span>
          <span className="text-xs text-cherry dark:text-[#f27a8b] font-semibold block mt-0.5">Completed</span>
        </div>
        <div className="p-4 border border-light-border bg-bg-soft/60 rounded-2xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex flex-col justify-between">
          <span className="text-[10px] text-light-text-muted font-bold uppercase tracking-wider">
            Cancelled
          </span>
          <span className="text-xl font-bold text-light-text-main font-serif mt-1">
            {stats.cancelled}
          </span>
          <span className="text-xs text-light-text-muted block mt-0.5">Cancelled orders</span>
        </div>
      </div>

      {/* Filters row */}
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <div className="relative w-full sm:max-w-xs">
          <FiSearch
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-light-text-muted"
            size={14}
          />
          <input
            type="text"
            placeholder="Search orders by ID, name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full min-h-11 pl-9 pr-4 py-2 text-base md:text-xs rounded-full border border-light-border bg-bg-warm text-light-text-main placeholder:text-light-text-muted focus:outline-none focus:ring-1 focus:ring-primary dark:bg-dark-surface dark:border-dark-border"
          />
        </div>

        <div className="flex flex-wrap gap-3 items-center justify-end w-full sm:w-auto">
          <select
            aria-label="Filter by order status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-11 text-base md:text-xs bg-bg-warm text-light-text-main border border-light-border rounded-full py-2 px-4 focus:outline-none dark:bg-dark-surface dark:border-dark-border"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="payment_verification">Payment verification</option>
            <option value="confirmed">Confirmed</option>
            <option value="processing">Processing</option>
            <option value="packed">Packed</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            aria-label="Filter by payment status"
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="min-h-11 text-base md:text-xs bg-bg-warm text-light-text-main border border-light-border rounded-full py-2 px-4 focus:outline-none dark:bg-dark-surface dark:border-dark-border"
          >
            <option value="all">All Payments</option>
            <option value="pending">Pending</option>
            <option value="verification_pending">Verification pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Declined</option>
          </select>
          <select
            aria-label="Filter by date range"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="min-h-11 text-base md:text-xs bg-bg-warm text-light-text-main border border-light-border rounded-full py-2 px-4 dark:bg-dark-surface dark:border-dark-border"
          >
            <option value="all">Any date</option>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
          </select>
        </div>
      </div>

      {/* Orders Table list */}
      {filteredOrders.length === 0 ? (
        <div className="p-12 text-center border border-light-border bg-bg-soft/40 dark:bg-dark-surface rounded-3xl shadow-xs">
          <p className="text-sm text-light-text-muted italic">No orders found matching filters.</p>
        </div>
      ) : (
        <div className="w-full max-w-full overflow-x-auto border border-light-border rounded-[2rem] bg-bg-warm shadow-xs dark:border-dark-border dark:bg-dark-surface">
          <table className="w-full min-w-[820px] text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-light-border dark:border-dark-border text-light-text-muted font-bold uppercase tracking-wider bg-bg-soft/50 dark:bg-dark-bg/40">
                <th className="p-4 pl-6">Order</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Date</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Status</th>
                <th className="p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border/40 dark:divide-dark-border/40 text-light-text-muted">
              {filteredOrders.map((ord) => {
                const customerName = ord.shippingAddress?.name || "Guest Customer";
                const customerEmail = ord.customerEmail || "No email on file";
                const customerPhone = ord.shippingAddress?.phone || "No phone on file";

                return (
                  <tr key={ord.id} className="hover:bg-bg-soft/5 transition-colors">
                    {/* Order ID */}
                    <td className="p-4 pl-6 font-mono font-bold text-light-text-main text-xs">
                      <div className="flex flex-col text-left">
                        <span>{ord.id.toUpperCase().slice(0, 8)}</span>
                        <span className="text-[8px] text-light-text-muted font-semibold mt-0.5 font-sans">
                          {ord.items?.length || 1} items
                        </span>
                      </div>
                    </td>

                    {/* Customer */}
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-xs font-serif shrink-0">
                          {customerName.charAt(0)}
                        </div>
                        <div className="text-left leading-tight">
                          <strong className="text-light-text-main block">{customerName}</strong>
                          <span className="text-[9px] text-light-text-muted mt-0.5 block">
                            {customerEmail}
                          </span>
                          <span className="text-[8px] text-light-text-muted block">
                            {customerPhone}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Date */}
                    <td className="p-4 font-semibold text-light-text-main">
                      {formatDate(ord.date)}
                    </td>

                    {/* Amount */}
                    <td className="p-4">
                      <div className="flex flex-col text-left">
                        <span className="font-serif font-semibold text-light-text-main text-sm">
                          {formatPrice(ord.total)}
                        </span>
                        <span className="text-[8px] text-light-text-muted font-bold mt-0.5 uppercase">
                          {ord.paymentMethod}
                        </span>
                      </div>
                    </td>

                    {/* Payment tag */}
                    <td className="p-4">
                      <span
                        className={cn(
                          "px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border",
                          ord.paymentMethod === "COD"
                            ? "bg-blush text-cherry-deep border-cherry/20 dark:bg-dark-bg dark:text-blush"
                            : "bg-blush-soft text-walnut border-walnut/20 dark:bg-dark-bg dark:text-[#f5ebdd]",
                        )}
                      >
                        {ord.paymentStatus === "paid"
                          ? "Paid"
                          : ord.paymentStatus === "verification_pending"
                            ? "Verification pending"
                            : "Pending"}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="p-4">{getStatusBadge(ord.status)}</td>

                    {/* Actions */}
                    <td className="p-4 pr-6 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={(e) => handleOpenDetails(e, ord)}
                          className="min-w-11 min-h-11 inline-flex items-center justify-center text-light-text-muted hover:text-light-text-main hover:bg-bg-soft rounded-full transition-colors cursor-pointer"
                          title="View order details"
                          aria-label="View order details"
                        >
                          <FiEye size={16} />
                        </button>
                        {ord.paymentMethod === "UPI" &&
                          ord.status === "payment_verification" &&
                          ord.paymentStatus === "verification_pending" &&
                          ord.paymentUtr && (
                            <>
                              <button
                                onClick={async () => {
                                  const res = await fetch(
                                    `${API_BASE}/orders/${ord.id}/payment/approve`,
                                    {
                                      method: "PUT",
                                      headers: {
                                        Authorization: `Bearer ${localStorage.getItem("minihooked_token") || ""}`,
                                      },
                                    },
                                  );
                                  const body = await res.json();
                                  if (!res.ok || !body.success) {
                                    showError(body.message || "Payment verification failed");
                                    return;
                                  }
                                  window.location.reload();
                                }}
                                className="min-h-11 px-3 rounded-full bg-walnut text-ivory text-[10px] font-bold cursor-pointer"
                              >
                                Mark paid
                              </button>
                              <button
                                onClick={async () => {
                                  const reason = window.prompt(
                                    "Reason for rejecting this payment?",
                                  );
                                  if (!reason) return;
                                  const res = await fetch(
                                    `${API_BASE}/orders/${ord.id}/payment/reject`,
                                    {
                                      method: "PUT",
                                      headers: {
                                        "Content-Type": "application/json",
                                        Authorization: `Bearer ${localStorage.getItem("minihooked_token") || ""}`,
                                      },
                                      body: JSON.stringify({ reason }),
                                    },
                                  );
                                  const body = await res.json();
                                  if (!res.ok || !body.success) {
                                    showError(body.message || "Payment rejection failed");
                                    return;
                                  }
                                  window.location.reload();
                                }}
                                className="min-h-11 px-3 rounded-full bg-cherry text-ivory text-[10px] font-bold cursor-pointer"
                              >
                                Reject
                              </button>
                            </>
                          )}
                        {phoneHref(ord.shippingAddress?.phone) && (
                          <a
                            href={phoneHref(ord.shippingAddress.phone)}
                            className="inline-flex items-center gap-1 min-h-11 px-3 rounded-full bg-blush-soft text-walnut dark:bg-dark-bg dark:text-[#f5ebdd] text-[10px] font-bold hover:underline"
                            title="Call customer"
                          >
                            <FiPhone size={11} />
                            <span>Call customer</span>
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={async () => {
                            const ok = await copyTextToClipboard(buildOrderSummaryText(ord));
                            if (ok) showSuccess("Order details copied to clipboard.");
                            else showError("Could not copy order details.");
                          }}
                          className="inline-flex items-center gap-1 min-h-11 px-3 rounded-full border border-light-border dark:border-dark-border text-[10px] font-bold cursor-pointer"
                          title="Copy order details"
                        >
                          <FiCopy size={11} />
                          <span>Copy order details</span>
                        </button>
                        <button
                          onClick={() => {
                            const content = `<h2>Packing slip</h2><p>Order #${ord.id.slice(0, 8).toUpperCase()}</p><p>${customerName}<br/>${[ord.shippingAddress?.house, ord.shippingAddress?.street, ord.shippingAddress?.area, ord.shippingAddress?.city, ord.shippingAddress?.state, ord.shippingAddress?.pincode].filter(Boolean).join(", ")}<br/>${customerPhone}</p><hr/><ul>${(ord.items || []).map((i) => `<li>${i.product?.name || "Item"} × ${i.quantity}</li>`).join("")}</ul><b>Total: ${formatPrice(ord.total)}</b>`;
                            const w = window.open("", "_blank", "width=700,height=800");
                            if (w) {
                              w.document.write(
                                `<html><head><title>Packing slip</title></head><body>${content}</body></html>`,
                              );
                              w.document.close();
                              w.focus();
                              w.print();
                            }
                          }}
                          className="min-h-11 px-3 rounded-full border border-light-border dark:border-dark-border bg-bg-soft text-light-text-main dark:bg-dark-bg text-[10px] font-bold cursor-pointer"
                        >
                          Print
                        </button>
                        <button
                          onClick={(e) => handleOpenStatus(e, ord)}
                          className="min-w-11 min-h-11 inline-flex items-center justify-center text-light-text-muted hover:text-primary hover:bg-blush/50 rounded-full transition-colors cursor-pointer"
                          title="Update order status"
                          aria-label="Update order status"
                        >
                          <FiEdit3 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal: Order Details */}
      <Modal
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        title={`Order Details #${selectedOrder?.id.toUpperCase().slice(0, 8)}`}
        size="md"
      >
        {selectedOrder && (
          <div className="space-y-6 text-xs text-left">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-b pb-4 dark:border-dark-border">
              <div>
                <strong className="block text-light-text-muted uppercase text-[9px] mb-1">
                  Customer Details
                </strong>
                <span className="block font-bold text-light-text-main">
                  {selectedOrder.shippingAddress?.name}
                </span>
                <span className="block text-light-text-muted">
                  {selectedOrder.customerEmail || "No email on file"}
                </span>
                <span className="block text-light-text-muted">
                  {selectedOrder.shippingAddress?.phone}
                </span>
              </div>
              <div>
                <strong className="block text-light-text-muted uppercase text-[9px] mb-1">
                  Shipping Address
                </strong>
                <span className="block text-light-text-main">
                  {[
                    selectedOrder.shippingAddress?.house,
                    selectedOrder.shippingAddress?.street,
                    selectedOrder.shippingAddress?.area,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </span>
                <span className="block text-light-text-main">
                  {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state}{" "}
                  {selectedOrder.shippingAddress?.pincode}
                </span>
                <span className="block text-light-text-main">
                  {selectedOrder.shippingAddress?.landmark
                    ? `Landmark: ${selectedOrder.shippingAddress.landmark}`
                    : "India"}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <strong className="block text-light-text-muted uppercase text-[9px]">
                Items Packed
              </strong>
              <div className="border border-light-border dark:border-dark-border rounded-2xl overflow-hidden divide-y divide-light-border/40">
                {selectedOrder.items?.map((it, idx) => (
                  <div key={idx} className="p-3 flex justify-between items-center">
                    <div>
                      <strong className="text-light-text-main block">
                        {it.product?.name || "Product"}
                      </strong>
                      <span className="text-[10px] text-light-text-muted">
                        Qty: {it.quantity || 1} | Price: {formatPrice(it.product?.price)}
                      </span>
                    </div>
                    <span className="font-bold text-light-text-main">
                      {formatPrice((it.product?.price || 0) * (it.quantity || 1))}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {selectedOrder.paymentUtr && (
              <div className="rounded-xl border p-3 space-y-2">
                <strong>UPI payment proof</strong>
                <p>UTR: {selectedOrder.paymentUtr}</p>
                {selectedOrder.paymentScreenshot && (
                  <a
                    href={selectedOrder.paymentScreenshot}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary underline"
                  >
                    View payment screenshot
                  </a>
                )}
                {selectedOrder.paymentRejectionReason && (
                  <p className="text-primary dark:text-blush">
                    Rejection reason: {selectedOrder.paymentRejectionReason}
                  </p>
                )}
              </div>
            )}
            {selectedOrder.internalNotes && (
              <div className="rounded-xl bg-oat/60 dark:bg-dark-bg p-3 text-light-text-main">
                <strong>Internal notes</strong>
                <p className="mt-1 whitespace-pre-wrap">{selectedOrder.internalNotes}</p>
              </div>
            )}
            <div className="flex justify-between items-center border-t pt-4 dark:border-dark-border text-sm">
              <span className="font-bold text-light-text-main">Total Order Value</span>
              <span className="font-serif font-semibold text-primary text-base">
                {formatPrice(selectedOrder.total)}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-3">
              {phoneHref(selectedOrder.shippingAddress?.phone) && (
                <a
                  href={phoneHref(selectedOrder.shippingAddress.phone)}
                  className="inline-flex items-center gap-1.5 min-h-11 px-4 rounded-full bg-blush-soft text-walnut dark:bg-dark-bg dark:text-[#f5ebdd] text-xs font-bold hover:underline"
                >
                  <FiPhone size={13} />
                  <span>Call customer</span>
                </a>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  const ok = await copyTextToClipboard(buildOrderSummaryText(selectedOrder));
                  if (ok) showSuccess("Order details copied to clipboard.");
                  else showError("Could not copy order details.");
                }}
                className="rounded-full"
              >
                Copy order details
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsDetailsOpen(false)}
                className="rounded-full"
              >
                Close Details
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal: Update Status */}
      <Modal
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        title="Process Order Status"
        size="sm"
      >
        <form onSubmit={handleStatusSubmit} className="space-y-4 text-left">
          <div className="space-y-1.5">
            <label className="text-[10px] uppercase font-bold text-light-text-muted block">
              Status State
            </label>
            <select
              value={statusVal}
              onChange={(e) => setStatusVal(e.target.value)}
              className="w-full min-h-11 text-base md:text-xs bg-bg-warm text-light-text-main dark:bg-dark-bg border border-light-border dark:border-dark-border rounded-xl py-2 px-3 focus:outline-none"
            >
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="processing">Processing</option>
              <option value="packed">Packed</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <Input
            label="Tracking Number (Optional)"
            placeholder="e.g. TRK10239402"
            value={trackingNumber}
            onChange={(e) => setTrackingNumber(e.target.value)}
          />

          <Input
            label="Internal notes (admin only)"
            type="textarea"
            rows={3}
            value={internalNotes}
            onChange={(e) => setInternalNotes(e.target.value)}
            placeholder="Private notes about this order"
          />
          <div className="flex justify-end gap-3 pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsStatusModalOpen(false)}
              className="rounded-full"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              className="rounded-full bg-primary hover:bg-primary-hover border-primary"
            >
              Save Update
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminOrdersPage;
