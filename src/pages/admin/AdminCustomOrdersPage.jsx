import React, { useState, useMemo } from "react";
import { useCustomer, useNotification } from "../../hooks";
import { Badge, Button, Modal, Input } from "../../components";
import { FiEye, FiArrowDown, FiSearch, FiCheck, FiX, FiPhone, FiDownload, FiExternalLink } from "react-icons/fi";
import {
  formatPrice,
  formatDate,
  phoneHref,
  copyTextToClipboard,
} from "../../utils/formatters";
import { cn } from "../../utils/cn";

const toDownloadUrl = (url = "") => {
  if (url.includes("res.cloudinary.com/") && url.includes("/upload/") && !url.includes("/upload/fl_attachment")) {
    return url.replace("/upload/", "/upload/fl_attachment/");
  }
  return url;
};

export const AdminCustomOrdersPage = () => {
  const { customOrders, updateCustomOrderStatus } = useCustomer();
  const { showSuccess, showWarning, showError } = useNotification();

  // Search/Filters states
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Modals state
  const [selectedReq, setSelectedReq] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isQuoteOpen, setIsQuoteOpen] = useState(false);

  // Quote fields
  const [quotePrice, setQuotePrice] = useState("");
  const [quoteTimeline, setQuoteTimeline] = useState("2 Weeks");
  const [quoteNotes, setQuoteNotes] = useState(
    "We have matching premium yarns ready to begin stitching!",
  );

  const handleOpenDetails = (e, req) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedReq(req);
    setIsDetailsOpen(true);
  };

  const handleOpenQuote = (e, req) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedReq(req);
    setQuotePrice(req.budget?.toString() || "");
    setIsQuoteOpen(true);
  };

  const handleQuoteSubmit = async (e) => {
    e.preventDefault();
    if (!selectedReq || !quotePrice) return;
    const priceNum = parseFloat(quotePrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      showError("Please enter a valid price.");
      return;
    }

    const res = await updateCustomOrderStatus(selectedReq.id, "accepted", quoteNotes, {
      quotedPrice: priceNum,
      completionTime: quoteTimeline,
    });

    if (res) {
      showSuccess(`Quote of ${formatPrice(priceNum)} sent to customer.`);
      setIsQuoteOpen(false);
      setIsDetailsOpen(false);
    }
  };

  const handleReject = async (e, req) => {
    e.preventDefault();
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to reject custom request #${req.id.slice(0, 5)}?`)) {
      const res = await updateCustomOrderStatus(
        req.id,
        "rejected",
        "Sorry, soursing specific color ranges is currently locked.",
      );
      if (res) {
        showWarning("Custom request rejected.");
      }
    }
  };

  // Stats calculation
  const stats = useMemo(() => {
    const total = customOrders.length;
    const newRequests = customOrders.filter(
      (o) =>
        o.status === "pending" ||
        o.status === "pending_review" ||
        o.status === "new" ||
        !o.quotedPrice,
    ).length;
    const quoted = customOrders.filter((o) => o.status === "accepted" && !o.approved).length; // Quote sent
    const accepted = customOrders.filter((o) => o.status === "accepted" && o.approved).length; // Client accepted
    const rejected = customOrders.filter((o) => o.status === "rejected").length;
    return { total, newRequests, quoted, accepted, rejected };
  }, [customOrders]);

  // Filtering
  const filteredRequests = useMemo(() => {
    return customOrders.filter((req) => {
      const matchesSearch =
        req.customerName?.toLowerCase().includes(search.toLowerCase()) ||
        req.id.toLowerCase().includes(search.toLowerCase());

      // Status mapping
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "new" &&
          (req.status === "pending" || req.status === "pending_review" || req.status === "new")) ||
        (statusFilter === "quoted" && req.status === "accepted" && !req.approved) ||
        (statusFilter === "accepted" && req.status === "accepted" && req.approved) ||
        (statusFilter === "rejected" && req.status === "rejected");

      return matchesSearch && matchesStatus;
    });
  }, [customOrders, search, statusFilter]);

  const getStatusBadge = (req) => {
    if (req.status === "rejected")
      return (
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blush text-primary border border-primary/20 dark:bg-dark-bg dark:text-blush">
          Rejected
        </span>
      );
    if (req.status === "accepted" && req.approved)
      return (
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-walnut text-ivory border border-walnut dark:bg-[#483220] dark:text-[#f5ebdd]">
          Accepted
        </span>
      );
    if (req.status === "accepted")
      return (
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blush-soft text-cherry-deep border border-cherry/25 dark:bg-dark-bg dark:text-[#f27a8b]">
          Quoted
        </span>
      );
    return (
      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-oat text-walnut border border-walnut/20 dark:bg-dark-bg dark:text-oat">
        New
      </span>
    );
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-8 space-y-8 text-left min-w-0">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-light-border pb-6 dark:border-dark-border">
        <div>
          <h1 className="text-3xl font-serif font-semibold text-light-text-main flex items-center gap-2">
            Custom Order Requests
          </h1>
          <p className="text-xs text-light-text-muted mt-1">
            Review, quote, accept or reject custom order requests.
          </p>
        </div>
        <Button
          variant="primary"
          iconRight={<FiArrowDown />}
          className="min-h-11 bg-primary hover:bg-primary-hover border-primary text-xs font-bold uppercase tracking-wider rounded-full px-6 shadow-xs whitespace-nowrap"
        >
          Export Requests
        </Button>
      </div>

      {/* Stats Summary strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6">
        <div className="p-4 border border-light-border bg-bg-soft/60 rounded-2xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex flex-col justify-between">
          <span className="text-[10px] text-light-text-muted font-bold uppercase tracking-wider">
            Total Requests
          </span>
          <span className="text-xl font-bold text-light-text-main font-serif mt-1">
            {stats.total}
          </span>
          <span className="text-xs text-light-text-muted block mt-0.5">All time requests</span>
        </div>
        <div className="p-4 border border-light-border bg-bg-soft/60 rounded-2xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex flex-col justify-between">
          <span className="text-[10px] text-light-text-muted font-bold uppercase tracking-wider">
            New Requests
          </span>
          <span className="text-xl font-bold text-light-text-main font-serif mt-1">
            {stats.newRequests}
          </span>
          <span className="text-xs text-primary dark:text-blush font-semibold block mt-0.5">
            Awaiting review
          </span>
        </div>
        <div className="p-4 border border-light-border bg-bg-soft/60 rounded-2xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex flex-col justify-between">
          <span className="text-[10px] text-light-text-muted font-bold uppercase tracking-wider">
            Quoted
          </span>
          <span className="text-xl font-bold text-light-text-main font-serif mt-1">
            {stats.quoted}
          </span>
          <span className="text-xs text-light-text-muted font-semibold block mt-0.5">Quote sent</span>
        </div>
        <div className="p-4 border border-light-border bg-bg-soft/60 rounded-2xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex flex-col justify-between">
          <span className="text-[10px] text-light-text-muted font-bold uppercase tracking-wider">
            Accepted
          </span>
          <span className="text-xl font-bold text-light-text-main font-serif mt-1">
            {stats.accepted}
          </span>
          <span className="text-xs text-cherry dark:text-[#f27a8b] font-bold block mt-0.5">
            In progress
          </span>
        </div>
        <div className="p-4 border border-light-border bg-bg-soft/60 rounded-2xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex flex-col justify-between">
          <span className="text-[10px] text-light-text-muted font-bold uppercase tracking-wider">
            Rejected
          </span>
          <span className="text-xl font-bold text-light-text-main font-serif mt-1">
            {stats.rejected}
          </span>
          <span className="text-xs text-light-text-muted block mt-0.5">Declined requests</span>
        </div>
      </div>

      {/* Filter Tools */}
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <div className="relative w-full sm:max-w-xs">
          <FiSearch
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-light-text-muted"
            size={14}
          />
          <input
            type="text"
            placeholder="Search requests by ID, name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full min-h-11 pl-9 pr-4 py-2 text-base md:text-xs rounded-full border border-light-border bg-bg-warm text-light-text-main placeholder:text-light-text-muted focus:outline-none focus:ring-1 focus:ring-primary dark:bg-dark-surface dark:border-dark-border"
          />
        </div>

        <div className="flex flex-wrap gap-3 items-center justify-end w-full sm:w-auto">
          <select
            aria-label="Filter custom requests by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-11 text-base md:text-xs bg-bg-warm text-light-text-main border border-light-border rounded-full py-2 px-4 focus:outline-none dark:bg-dark-surface dark:border-dark-border"
          >
            <option value="all">All Status</option>
            <option value="new">New</option>
            <option value="quoted">Quoted</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Requests table list */}
      {filteredRequests.length === 0 ? (
        <div className="p-12 text-center border border-light-border bg-bg-soft/40 dark:bg-dark-surface rounded-3xl shadow-xs">
          <p className="text-sm text-light-text-muted italic">
            No custom requests found matching filters.
          </p>
        </div>
      ) : (
        <div className="w-full max-w-full overflow-x-auto border border-light-border rounded-[2rem] bg-bg-warm shadow-xs dark:border-dark-border dark:bg-dark-surface">
          <table className="w-full min-w-[780px] text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-light-border dark:border-dark-border text-light-text-muted font-bold uppercase tracking-wider bg-bg-soft/50 dark:bg-dark-bg/40">
                <th className="p-4 pl-6">Request</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Category</th>
                <th className="p-4">Design Preview</th>
                <th className="p-4">Budget</th>
                <th className="p-4">Request Date</th>
                <th className="p-4">Status</th>
                <th className="p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border/40 dark:divide-dark-border/40 text-light-text-muted">
              {filteredRequests.map((req) => {
                const customerName = req.customerName || "Customer";
                const customerEmail = req.customerEmail || "—";
                const customerPhone = "";

                return (
                  <tr key={req.id} className="hover:bg-bg-soft/5 transition-colors">
                    {/* Request ID + title */}
                    <td className="p-4 pl-6 font-mono font-bold text-light-text-main text-xs">
                      <div className="flex flex-col text-left">
                        <span>{req.id.toUpperCase().slice(0, 8)}</span>
                        <span className="text-[8px] text-light-text-muted font-semibold mt-0.5 font-sans truncate max-w-[8rem]">
                          {req.description}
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
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="p-4 font-semibold text-light-text-main capitalize">
                      {"Custom request"}
                    </td>

                    {/* Design preview thumbnails */}
                    <td className="p-4">
                      <div className="flex gap-1.5 items-center">
                        {req.referenceImage ? (
                          <a
                            href={req.referenceImage}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Open full reference image"
                            className="inline-block shrink-0"
                          >
                            <img
                              src={req.referenceImage}
                              alt="Customer reference"
                              className="w-10 h-10 rounded-xl object-cover border-2 border-dashed border-cherry/40 dark:border-dark-border hover:scale-105 transition-transform"
                            />
                          </a>
                        ) : null}
                      </div>
                    </td>

                    {/* Budget range */}
                    <td className="p-4 font-semibold text-light-text-main">
                      {req.budget != null ? formatPrice(req.budget) : "Not specified"}
                    </td>

                    {/* Date */}
                    <td className="p-4 font-semibold text-light-text-main">
                      {req.date ? formatDate(req.date) : "—"}
                    </td>

                    {/* Status */}
                    <td className="p-4">{getStatusBadge(req)}</td>

                    {/* Actions */}
                    <td className="p-4 pr-6 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={(e) => handleOpenDetails(e, req)}
                          className="min-h-11 px-4 border border-primary/25 hover:border-primary text-primary text-xs font-bold uppercase tracking-wider rounded-full cursor-pointer bg-bg-warm dark:bg-dark-bg transition-colors"
                        >
                          View
                        </button>
                        {(req.status === "pending" ||
                          req.status === "pending_review" ||
                          req.status === "new" ||
                          !req.quotedPrice) && (
                          <>
                            <button
                              onClick={(e) => handleOpenQuote(e, req)}
                              className="min-w-11 min-h-11 inline-flex items-center justify-center text-cherry hover:bg-blush-soft dark:text-[#f27a8b] dark:hover:bg-dark-bg rounded-full transition-colors cursor-pointer"
                              title="Accept & Send Quote"
                              aria-label="Accept and send quote"
                            >
                              ✓
                            </button>
                            <button
                              onClick={(e) => handleReject(e, req)}
                              className="min-w-11 min-h-11 inline-flex items-center justify-center text-primary hover:bg-blush dark:text-blush dark:hover:bg-dark-bg rounded-full transition-colors cursor-pointer"
                              title="Reject Request"
                              aria-label="Reject custom request"
                            >
                              ✕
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
        title={`Custom order request details #${selectedReq?.id.toUpperCase().slice(0, 8)}`}
        size="md"
      >
        {selectedReq && (
          <div className="space-y-6 text-xs text-left">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-b pb-4 dark:border-dark-border">
              <div>
                <strong className="block text-light-text-muted uppercase text-[9px] mb-1">
                  Customer info
                </strong>
                <span className="block font-bold text-light-text-main">
                  {selectedReq.customerName || "Customer"}
                </span>
                <span className="block text-light-text-muted">
                  {selectedReq.customerEmail || "—"}
                </span>
              </div>
              <div>
                <strong className="block text-light-text-muted uppercase text-[9px] mb-1">
                  Budget Target
                </strong>
                <span className="block text-base font-serif font-semibold text-primary">
                  {selectedReq.budget != null ? formatPrice(selectedReq.budget) : "Not specified"}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <strong className="block text-light-text-muted uppercase text-[9px]">
                Custom instructions
              </strong>
              <div className="p-4 border rounded-2xl bg-bg-warm/30 text-light-text-main font-serif italic leading-relaxed">
                "{selectedReq.description || "No description provided."}"
              </div>
            </div>

            {selectedReq.referenceImage && (
              <div className="space-y-2">
                <strong className="block text-light-text-muted uppercase text-[9px]">
                  Reference photo
                </strong>
                <div className="flex flex-wrap items-center gap-4">
                  <a
                    href={selectedReq.referenceImage}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block shrink-0"
                    title="Open full image in a new tab"
                  >
                    <img
                      src={selectedReq.referenceImage}
                      alt="Customer reference"
                      className="w-24 h-24 rounded-2xl object-cover border-2 border-dashed border-cherry/40 dark:border-dark-border hover:scale-[1.03] transition-transform"
                    />
                  </a>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={selectedReq.referenceImage}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-11 px-4 rounded-full border-2 border-walnut/20 dark:border-dark-border text-light-text-main text-xs font-bold hover:border-cherry"
                    >
                      <FiExternalLink size={13} />
                      <span>Open full image</span>
                    </a>
                    <a
                      href={toDownloadUrl(selectedReq.referenceImage)}
                      download
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-11 px-4 rounded-full bg-blush-soft text-walnut dark:bg-dark-bg dark:text-[#f5ebdd] text-xs font-bold hover:underline"
                    >
                      <FiDownload size={13} />
                      <span>Download image</span>
                    </a>
                  </div>
                </div>
              </div>
            )}

            {selectedReq.quotedPrice && (
              <div className="p-4 border border-cherry/25 rounded-2xl bg-blush-soft/60 dark:bg-dark-bg text-xs space-y-2">
                <strong className="block text-cherry-deep dark:text-[#f27a8b] uppercase text-[10px]">
                  Active Quotation Sent
                </strong>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-light-text-main font-semibold">
                  <div>Quoted Price: {formatPrice(selectedReq.quotedPrice)}</div>
                  <div>Crafting Timeline: {selectedReq.completionTime || "2 Weeks"}</div>
                  <div className="sm:col-span-2 text-light-text-muted font-normal mt-1">
                    Admin Notes: {selectedReq.notes || "Yarn sets ready."}
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-3 pt-3">
              {phoneHref(selectedReq.customerPhone || selectedReq.phone) && (
                <a
                  href={phoneHref(selectedReq.customerPhone || selectedReq.phone)}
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
                  const summary = [
                    `Custom Order #${selectedReq.id.toUpperCase().slice(0, 8)}`,
                    `Customer: ${selectedReq.customerName || "Customer"}`,
                    selectedReq.customerEmail ? `Email: ${selectedReq.customerEmail}` : "",
                    selectedReq.customerPhone || selectedReq.phone
                      ? `Phone: ${selectedReq.customerPhone || selectedReq.phone}`
                      : "",
                    selectedReq.productType ? `Type: ${selectedReq.productType}` : "",
                    selectedReq.budget != null ? `Budget: ${formatPrice(selectedReq.budget)}` : "",
                    selectedReq.description ? `Notes: ${selectedReq.description}` : "",
                  ]
                    .filter(Boolean)
                    .join("\n");
                  const ok = await copyTextToClipboard(summary);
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
              {!selectedReq.quotedPrice && selectedReq.status !== "rejected" && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={(e) => handleOpenQuote(e, selectedReq)}
                  className="rounded-full bg-primary hover:bg-primary-hover border-primary"
                >
                  Accept & Quote Request
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Send Quote Modal */}
      <Modal
        isOpen={isQuoteOpen}
        onClose={() => setIsQuoteOpen(false)}
        title="Send Price Quote"
        size="sm"
      >
        <form onSubmit={handleQuoteSubmit} className="space-y-4 text-left">
          <Input
            label="Quoted Price (₹) *"
            type="number"
            step="0.01"
            value={quotePrice}
            onChange={(e) => setQuotePrice(e.target.value)}
            required
          />

          <Input
            label="Completion Timeline *"
            placeholder="e.g. 2 Weeks"
            value={quoteTimeline}
            onChange={(e) => setQuoteTimeline(e.target.value)}
            required
          />

          <div className="space-y-1.5">
            <label className="text-[10px] uppercase font-bold text-light-text-muted block">
              Notes to Customer
            </label>
            <textarea
              rows={3}
              value={quoteNotes}
              onChange={(e) => setQuoteNotes(e.target.value)}
              className="w-full text-base md:text-xs border border-light-border rounded-xl p-3 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsQuoteOpen(false)}
              className="rounded-full"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              className="rounded-full bg-primary hover:bg-primary-hover border-primary"
            >
              Send Quotation
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminCustomOrdersPage;
