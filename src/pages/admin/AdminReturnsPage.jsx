import React, { useState, useMemo } from "react";
import { useCustomer, useNotification } from "../../hooks";
import { Button, Modal } from "../../components";
import { FiEye, FiCheck, FiX, FiArrowDown, FiSearch, FiPhone } from "react-icons/fi";
import {
  formatDate,
  phoneHref,
  buildOrderSummaryText,
  copyTextToClipboard,
} from "../../utils/formatters";

export const AdminReturnsPage = () => {
  const { returns, approveReturnRequest, rejectReturnRequest } = useCustomer();
  const { showSuccess, showWarning, showError } = useNotification();

  // Search/Filters states
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [reasonFilter, setReasonFilter] = useState("all");
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedReturn, setSelectedReturn] = useState(null);

  const handleApprove = async (e, issue) => {
    e.preventDefault();
    e.stopPropagation();
    await approveReturnRequest(issue.id);
    showSuccess(`Order issue #${issue.id.slice(0, 6).toUpperCase()} marked resolved.`);
  };

  const handleReject = async (e, issue) => {
    e.preventDefault();
    e.stopPropagation();
    await rejectReturnRequest(issue.id);
    showWarning(`Order issue #${issue.id.slice(0, 6).toUpperCase()} closed.`);
  };

  const handleOpenDetails = (e, issue) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedReturn(issue);
    setIsDetailsOpen(true);
  };

  // Stats calculation
  const stats = useMemo(() => {
    const total = returns.length;
    const open = returns.filter(
      (r) => r.status === "pending" || r.status === "requested",
    ).length;
    const resolved = returns.filter(
      (r) => r.status === "approved" || r.status === "completed",
    ).length;
    const closed = returns.filter((r) => r.status === "rejected").length;
    return { total, open, resolved, closed };
  }, [returns]);

  // Filtering
  const filteredReturns = useMemo(() => {
    return returns.filter((r) => {
      const customerName = r.customerName || "";
      const matchesSearch =
        r.id.toLowerCase().includes(search.toLowerCase()) ||
        (r.orderId || "").toLowerCase().includes(search.toLowerCase()) ||
        customerName.toLowerCase().includes(search.toLowerCase()) ||
        (r.reason || "").toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "all" || r.status.toLowerCase() === statusFilter.toLowerCase();

      const matchesTopic =
        reasonFilter === "all" ||
        (r.reason || "").toLowerCase().includes(reasonFilter.toLowerCase());

      return matchesSearch && matchesStatus && matchesTopic;
    });
  }, [returns, search, statusFilter, reasonFilter]);

  const getStatusBadge = (status) => {
    const lower = status.toLowerCase();
    if (lower === "approved" || lower === "completed")
      return (
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-walnut text-ivory border border-walnut dark:bg-[#483220] dark:text-[#f5ebdd]">
          Resolved
        </span>
      );
    if (lower === "rejected")
      return (
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blush text-cherry-deep border border-cherry/25 dark:bg-dark-bg dark:text-[#f27a8b]">
          Closed
        </span>
      );
    return (
      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-oat text-walnut border border-walnut/20 dark:bg-dark-bg dark:text-oat">
        Open
      </span>
    );
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-8 space-y-8 text-left min-w-0">
      {/* Header Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-light-border pb-6 dark:border-dark-border">
        <div>
          <h1 className="text-3xl font-serif font-semibold text-light-text-main">
            Order Issues
          </h1>
          <p className="text-xs text-light-text-muted mt-1">
            Review and respond to customer messages about delivered orders.
          </p>
        </div>
        <Button
          onClick={() => {
            const rows = [
              ["Issue ID", "Order ID", "Customer", "Email", "Message", "Status", "Date"],
              ...filteredReturns.map((r) => [
                r.id,
                r.orderId,
                r.customerName,
                r.customerEmail,
                r.reason,
                r.status,
                r.date,
              ]),
            ];
            const csv = rows
              .map((row) => row.map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`).join(","))
              .join("\n");
            const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
            const a = document.createElement("a");
            a.href = url;
            a.download = "order-issues.csv";
            a.click();
            URL.revokeObjectURL(url);
          }}
          variant="primary"
          className="min-h-11 bg-primary hover:bg-primary-hover border-primary text-xs font-bold uppercase tracking-wider rounded-full py-2.5 px-6 shadow-xs inline-flex items-center gap-2"
        >
          Export Issues <FiArrowDown />
        </Button>
      </div>

      {/* Stats Summary strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="p-4 border border-light-border bg-bg-soft/60 rounded-2xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex flex-col justify-between">
          <span className="text-[10px] text-light-text-muted font-bold uppercase tracking-wider">
            Total Issues
          </span>
          <span className="text-xl font-bold text-light-text-main font-serif mt-1">
            {stats.total}
          </span>
          <span className="text-xs text-light-text-muted block mt-0.5">All reported messages</span>
        </div>
        <div className="p-4 border border-light-border bg-bg-soft/60 rounded-2xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex flex-col justify-between">
          <span className="text-[10px] text-light-text-muted font-bold uppercase tracking-wider">
            Open
          </span>
          <span className="text-xl font-bold text-light-text-main font-serif mt-1">
            {stats.open}
          </span>
          <span className="text-xs text-primary font-semibold block mt-0.5">
            Awaiting response
          </span>
        </div>
        <div className="p-4 border border-light-border bg-bg-soft/60 rounded-2xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex flex-col justify-between">
          <span className="text-[10px] text-light-text-muted font-bold uppercase tracking-wider">
            Resolved
          </span>
          <span className="text-xl font-bold text-light-text-main font-serif mt-1">
            {stats.resolved}
          </span>
          <span className="text-xs text-cherry dark:text-[#f27a8b] font-semibold block mt-0.5">
            Marked resolved
          </span>
        </div>
        <div className="p-4 border border-light-border bg-bg-soft/60 rounded-2xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex flex-col justify-between">
          <span className="text-[10px] text-light-text-muted font-bold uppercase tracking-wider">
            Closed
          </span>
          <span className="text-xl font-bold text-light-text-main font-serif mt-1">
            {stats.closed}
          </span>
          <span className="text-xs text-light-text-muted block mt-0.5">Closed threads</span>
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
            placeholder="Search issues by ID, customer, or message..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full min-h-11 pl-9 pr-4 py-2 text-base md:text-xs rounded-full border border-light-border bg-bg-warm text-light-text-main placeholder:text-light-text-muted focus:outline-none focus:ring-1 focus:ring-primary dark:bg-dark-surface dark:border-dark-border"
          />
        </div>

        <div className="flex flex-wrap gap-3 items-center justify-end w-full sm:w-auto">
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-11 text-base md:text-xs bg-bg-warm text-light-text-main border border-light-border rounded-full py-2 px-4 focus:outline-none dark:bg-dark-surface dark:border-dark-border"
          >
            <option value="all">All Status</option>
            <option value="pending">Open</option>
            <option value="approved">Resolved</option>
            <option value="rejected">Closed</option>
          </select>

          <select
            aria-label="Filter by topic"
            value={reasonFilter}
            onChange={(e) => setReasonFilter(e.target.value)}
            className="min-h-11 text-base md:text-xs bg-bg-warm text-light-text-main border border-light-border rounded-full py-2 px-4 focus:outline-none dark:bg-dark-surface dark:border-dark-border"
          >
            <option value="all">All Messages</option>
            <option value="damaged">Damaged in transit</option>
            <option value="missing">Missing item</option>
            <option value="wrong">Wrong item</option>
          </select>
        </div>
      </div>

      {/* Order Issues Table list */}
      {filteredReturns.length === 0 ? (
        <div className="p-12 text-center border border-light-border bg-bg-soft/40 dark:bg-dark-surface rounded-3xl shadow-xs">
          <p className="text-sm text-light-text-muted italic">
            No order issues found matching filters.
          </p>
        </div>
      ) : (
        <div className="w-full max-w-full overflow-x-auto border border-light-border rounded-[2rem] bg-bg-warm shadow-xs dark:border-dark-border dark:bg-dark-surface">
          <table className="w-full min-w-[680px] text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-light-border dark:border-dark-border text-light-text-muted font-bold uppercase tracking-wider bg-bg-soft/50 dark:bg-dark-bg/40">
                <th className="p-4 pl-6">Issue ID</th>
                <th className="p-4">Order ID</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Message</th>
                <th className="p-4">Status</th>
                <th className="p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border/40 dark:divide-dark-border/40 text-light-text-muted">
              {filteredReturns.map((r) => {
                const customerName = r.customerName || "Customer";
                const customerEmail = r.customerEmail || "—";
                const orderId = r.orderId || "—";

                return (
                  <tr key={r.id} className="hover:bg-bg-soft/30 dark:hover:bg-dark-surface-hover/40 transition-colors">
                    <td className="p-4 pl-6 font-mono font-bold text-light-text-main text-xs">
                      <div className="flex flex-col text-left">
                        <span>{r.id.toUpperCase().slice(0, 8)}</span>
                        <span className="text-[10px] text-light-text-muted font-semibold mt-0.5 font-sans">
                          {r.date ? formatDate(r.date) : "—"}
                        </span>
                      </div>
                    </td>

                    <td className="p-4 font-mono font-semibold text-light-text-main">
                      {orderId.toUpperCase().slice(0, 8)}
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blush text-primary font-bold flex items-center justify-center text-xs font-serif shrink-0 dark:bg-dark-bg">
                          {customerName.charAt(0)}
                        </div>
                        <div className="text-left leading-tight">
                          <strong className="text-light-text-main block">{customerName}</strong>
                          <span className="text-[10px] text-light-text-muted mt-0.5 block">
                            {customerEmail}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="p-4 italic text-light-text-main font-serif max-w-xs">
                      "{r.reason || "No message supplied"}"
                    </td>

                    <td className="p-4">{getStatusBadge(r.status)}</td>

                    <td className="p-4 pr-6 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={(e) => handleOpenDetails(e, r)}
                          className="min-w-11 min-h-11 inline-flex items-center justify-center text-light-text-muted hover:text-light-text-main hover:bg-bg-soft rounded-full transition-colors cursor-pointer"
                          title="View issue details"
                          aria-label="View issue details"
                        >
                          <FiEye size={16} />
                        </button>
                        {r.status === "pending" && (
                          <>
                            <button
                              onClick={(e) => handleApprove(e, r)}
                              className="min-w-11 min-h-11 inline-flex items-center justify-center text-cherry hover:bg-blush-soft rounded-full transition-colors cursor-pointer dark:text-[#f27a8b] dark:hover:bg-dark-bg"
                              title="Mark issue resolved"
                              aria-label="Mark issue resolved"
                            >
                              <FiCheck size={16} />
                            </button>
                            <button
                              onClick={(e) => handleReject(e, r)}
                              className="min-w-11 min-h-11 inline-flex items-center justify-center text-primary hover:bg-blush rounded-full transition-colors cursor-pointer dark:text-blush dark:hover:bg-dark-bg"
                              title="Close issue"
                              aria-label="Close issue"
                            >
                              <FiX size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Details Modal */}
      <Modal
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        title="Order Issue Details"
        size="sm"
      >
        {selectedReturn && (
          <div className="space-y-4 text-xs text-left">
            <div>
              <strong className="block text-light-text-muted uppercase text-[10px] mb-0.5">
                Customer
              </strong>
              <span className="block font-bold text-light-text-main">
                {selectedReturn.customerName}
              </span>
              <span className="text-[11px] text-light-text-muted">
                {selectedReturn.date ? formatDate(selectedReturn.date) : "—"}
              </span>
            </div>
            <div>
              <strong className="block text-light-text-muted uppercase text-[10px] mb-0.5">
                Customer Message
              </strong>
              <p className="p-4 border border-light-border rounded-2xl bg-bg-soft/50 dark:bg-dark-bg italic text-light-text-main font-serif">
                "{selectedReturn.reason || "No message supplied."}"
              </p>
            </div>
            <div className="flex flex-wrap justify-end gap-2 pt-2">
              {phoneHref(selectedReturn.phone || selectedReturn.order?.shippingAddress?.phone) && (
                <a
                  href={phoneHref(selectedReturn.phone || selectedReturn.order?.shippingAddress?.phone)}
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
                  const summary = selectedReturn.order
                    ? `${buildOrderSummaryText(selectedReturn.order)}\nIssue: ${selectedReturn.reason || "N/A"}`
                    : [
                        `Order #${(selectedReturn.orderId || selectedReturn.id || "").slice(0, 8).toUpperCase()}`,
                        `Customer: ${selectedReturn.customerName || "Customer"}`,
                        selectedReturn.phone ? `Phone: ${selectedReturn.phone}` : "",
                        selectedReturn.reason ? `Issue: ${selectedReturn.reason}` : "",
                      ]
                        .filter(Boolean)
                        .join("\n");
                  const ok = await copyTextToClipboard(summary);
                  if (ok) showSuccess("Order details copied to clipboard.");
                  else showError("Could not copy order details.");
                }}
                className="rounded-full min-h-11 px-5"
              >
                Copy order details
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsDetailsOpen(false)}
                className="rounded-full min-h-11 px-5"
              >
                Close Details
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminReturnsPage;
