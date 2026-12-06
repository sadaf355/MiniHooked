import React, { useState, useMemo } from "react";
import { useProducts, useNotification } from "../../hooks";
import { Badge, Button, Modal } from "../../components";
import { FiEye, FiTrash2, FiCheck, FiArrowDown, FiSearch } from "react-icons/fi";
import { formatDate, formatPrice } from "../../utils/formatters";
import { cn } from "../../utils/cn";

export const AdminReviewsPage = () => {
  const { reviews, products, approveReview, deleteReview, hideReview } = useProducts();
  const { showSuccess, showWarning } = useNotification();

  // Search/Filters states
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState(null);

  const handleApprove = async (e, r) => {
    e.preventDefault();
    e.stopPropagation();
    await approveReview(r.id);
    showSuccess(`Review by ${r.userName} approved!`);
  };

  const handleReject = async (e, r) => {
    e.preventDefault();
    e.stopPropagation();
    await hideReview(r.id); // Hides/rejects review
    showWarning(`Review by ${r.userName} has been rejected.`);
  };

  const handleDelete = async (e, r) => {
    e.preventDefault();
    e.stopPropagation();
    if (window.confirm("Delete this review permanently?")) {
      await deleteReview(r.id);
      showSuccess("Review deleted.");
    }
  };

  const handleOpenDetails = (e, r) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedReview(r);
    setIsDetailsOpen(true);
  };

  // Stats calculation
  const stats = useMemo(() => {
    const total = reviews.length;
    const approved = reviews.filter((r) => r.approved).length;
    const pending = reviews.filter((r) => !r.approved && r.status !== "REJECTED").length;
    const rejected = reviews.filter((r) => r.status === "REJECTED").length;
    const totalRatingSum = reviews.reduce((sum, r) => sum + r.rating, 0);
    const avg = total > 0 ? (totalRatingSum / total).toFixed(1) : "0.0";
    return { total, approved, pending, rejected, avg };
  }, [reviews]);

  // Filtering
  const filteredReviews = useMemo(() => {
    return reviews.filter((r) => {
      const matchesSearch =
        r.userName.toLowerCase().includes(search.toLowerCase()) ||
        r.comment.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "approved" && r.approved) ||
        (statusFilter === "pending" && !r.approved && r.status !== "REJECTED") ||
        (statusFilter === "rejected" && r.status === "REJECTED");

      const matchesRating = ratingFilter === "all" || r.rating === parseInt(ratingFilter);

      return matchesSearch && matchesStatus && matchesRating;
    });
  }, [reviews, search, statusFilter, ratingFilter]);

  return (
    <div className="w-full max-w-7xl mx-auto px-6 md:px-8 py-10 space-y-8 text-left bg-bg-warm/10">
      {/* Header Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-6 dark:border-dark-border">
        <div>
          <h1 className="text-3xl font-serif font-semibold text-light-text-main flex items-center gap-2">
            Reviews <span className="text-primary text-2xl">❤️</span>
          </h1>
          <p className="text-xs text-light-text-muted mt-1">
            Manage and moderate customer reviews and ratings.
          </p>
        </div>
        <Button
          variant="primary"
          className="bg-primary hover:bg-primary-hover border-primary text-xs font-bold uppercase tracking-wider rounded-full py-2.5 px-6 shadow-xs flex items-center gap-2"
        >
          Export Reviews <FiArrowDown />
        </Button>
      </div>

      {/* Stats Summary strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-6">
        <div className="p-4 border border-light-border bg-bg-soft/60 rounded-2xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex flex-col justify-between">
          <span className="text-[10px] text-light-text-muted font-bold uppercase tracking-wider">
            Total Reviews
          </span>
          <span className="text-xl font-bold text-light-text-main font-serif mt-1">
            {stats.total}
          </span>
          <span className="text-xs text-light-text-muted block mt-0.5">All time reviews</span>
        </div>
        <div className="p-4 border border-light-border bg-bg-soft/60 rounded-2xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex flex-col justify-between">
          <span className="text-[10px] text-light-text-muted font-bold uppercase tracking-wider">
            Approved
          </span>
          <span className="text-xl font-bold text-light-text-main font-serif mt-1">
            {stats.approved}
          </span>
          <span className="text-xs text-cherry dark:text-[#f27a8b] font-semibold block mt-0.5">
            Published reviews
          </span>
        </div>
        <div className="p-4 border border-light-border bg-bg-soft/60 rounded-2xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex flex-col justify-between">
          <span className="text-[10px] text-light-text-muted font-bold uppercase tracking-wider">
            Pending
          </span>
          <span className="text-xl font-bold text-light-text-main font-serif mt-1">
            {stats.pending}
          </span>
          <span className="text-xs text-primary dark:text-blush font-semibold block mt-0.5">
            Awaiting approval
          </span>
        </div>
        <div className="p-4 border border-light-border bg-bg-soft/60 rounded-2xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex flex-col justify-between">
          <span className="text-[10px] text-light-text-muted font-bold uppercase tracking-wider">
            Rejected
          </span>
          <span className="text-xl font-bold text-light-text-main font-serif mt-1">
            {stats.rejected}
          </span>
          <span className="text-xs text-light-text-muted block mt-0.5">Hidden reviews</span>
        </div>
        <div className="p-4 border border-light-border bg-bg-soft/60 rounded-2xl shadow-xs dark:bg-dark-surface dark:border-dark-border flex flex-col justify-between">
          <span className="text-[10px] text-light-text-muted font-bold uppercase tracking-wider">
            Average Rating
          </span>
          <span className="text-xl font-bold text-light-text-main font-serif mt-1">
            {stats.avg} / 5
          </span>
          <span className="text-xs text-cherry dark:text-[#f27a8b] font-semibold block mt-0.5">
            Satisfied score
          </span>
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
            placeholder="Search reviews by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full min-h-11 pl-9 pr-4 py-2 text-base md:text-xs rounded-full border border-light-border bg-bg-warm text-light-text-main placeholder:text-light-text-muted focus:outline-none focus:ring-1 focus:ring-primary dark:bg-dark-surface dark:border-dark-border"
          />
        </div>

        <div className="flex flex-wrap gap-3 items-center justify-end w-full sm:w-auto">
          <select
            aria-label="Filter reviews by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-11 text-base md:text-xs bg-bg-warm text-light-text-main border border-light-border rounded-full py-2 px-4 focus:outline-none dark:bg-dark-surface dark:border-dark-border"
          >
            <option value="all">All Status</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
          </select>

          <select
            aria-label="Filter reviews by rating"
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="min-h-11 text-base md:text-xs bg-bg-warm text-light-text-main border border-light-border rounded-full py-2 px-4 focus:outline-none dark:bg-dark-surface dark:border-dark-border"
          >
            <option value="all">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </select>
        </div>
      </div>

      {/* Reviews Table list */}
      {filteredReviews.length === 0 ? (
        <div className="p-12 text-center border border-light-border bg-bg-soft/40 dark:bg-dark-surface rounded-3xl shadow-xs">
          <p className="text-sm text-light-text-muted italic">No reviews found matching filters.</p>
        </div>
      ) : (
        <div className="w-full max-w-full overflow-x-auto border border-light-border rounded-[2rem] bg-bg-warm shadow-xs dark:border-dark-border dark:bg-dark-surface">
          <table className="w-full min-w-[720px] text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-light-border dark:border-dark-border text-light-text-muted font-bold uppercase tracking-wider bg-bg-soft/50 dark:bg-dark-bg/40">
                <th className="p-4 pl-6">Review</th>
                <th className="p-4">Product</th>
                <th className="p-4">Rating</th>
                <th className="p-4">Status</th>
                <th className="p-4">Date</th>
                <th className="p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border/40 dark:divide-dark-border/40 text-light-text-muted">
              {filteredReviews.map((r) => {
                const associatedProduct = products.find((p) => p.id === r.productId);

                const isPending = !r.approved && r.status !== "REJECTED";

                return (
                  <tr key={r.id} className="hover:bg-bg-soft/5 transition-colors">
                    {/* Review text & customer details */}
                    <td className="p-4 pl-6 max-w-sm">
                      <div className="flex items-start gap-3 text-left">
                        <div className="w-8 h-8 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-xs font-serif shrink-0 mt-0.5">
                          {(r.userName || "C").charAt(0)}
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <strong className="text-light-text-main">{r.userName}</strong>
                          </div>

                          <p className="text-light-text-main font-serif italic leading-relaxed mt-1.5">
                            "{r.comment}"
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Product info */}
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        {associatedProduct?.image || associatedProduct?.images?.[0] ? (
                          <img
                            src={associatedProduct.image || associatedProduct.images?.[0]}
                            alt=""
                            className="w-10 h-10 object-cover rounded-xl border"
                          />
                        ) : (
                          <span className="w-10 h-10 rounded-xl bg-bg-soft grid place-items-center">
                            —
                          </span>
                        )}
                        <div className="text-left leading-tight">
                          <strong className="text-light-text-main block">
                            {associatedProduct?.name || "Product unavailable"}
                          </strong>
                          <span className="text-[10px] text-light-text-muted mt-0.5 block">
                            {associatedProduct?.price != null
                              ? formatPrice(associatedProduct.price)
                              : "—"}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Rating stars */}
                    <td className="p-4">
                      <div className="flex text-primary gap-0.5 text-xs">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span key={i} className={i < r.rating ? "opacity-100" : "opacity-30"}>
                            ★
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Status badge */}
                    <td className="p-4">
                      <span
                        className={cn(
                          "px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border",
                          r.approved
                            ? "bg-walnut text-ivory border-walnut dark:bg-[#483220] dark:text-[#f5ebdd]"
                            : r.status === "REJECTED"
                              ? "bg-blush text-cherry-deep border-cherry/25 dark:bg-dark-bg dark:text-[#f27a8b]"
                              : "bg-oat text-walnut border-walnut/20 dark:bg-dark-bg dark:text-oat",
                        )}
                      >
                        {r.approved ? "Approved" : r.status === "REJECTED" ? "Rejected" : "Pending"}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="p-4 font-semibold text-light-text-main">
                      {r.date ? formatDate(r.date) : "—"}
                    </td>

                    {/* Actions */}
                    <td className="p-4 pr-6 text-right font-medium">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={(e) => handleOpenDetails(e, r)}
                          className="min-w-11 min-h-11 inline-flex items-center justify-center text-light-text-muted hover:text-light-text-main hover:bg-bg-soft rounded-full transition-colors cursor-pointer"
                          title="View review details"
                          aria-label="View review details"
                        >
                          <FiEye size={16} />
                        </button>
                        {isPending && (
                          <button
                            onClick={(e) => handleApprove(e, r)}
                            className="min-w-11 min-h-11 inline-flex items-center justify-center text-cherry hover:bg-blush-soft dark:text-[#f27a8b] dark:hover:bg-dark-bg rounded-full transition-colors cursor-pointer"
                            title="Approve review"
                            aria-label="Approve review"
                          >
                            <FiCheck size={16} />
                          </button>
                        )}
                        {r.status !== "REJECTED" && (
                          <button
                            onClick={(e) => handleReject(e, r)}
                            className="min-w-11 min-h-11 inline-flex items-center justify-center text-primary hover:bg-blush dark:text-blush dark:hover:bg-dark-bg rounded-full transition-colors cursor-pointer"
                            title="Reject review"
                            aria-label="Reject review"
                          >
                            ✕
                          </button>
                        )}
                        <button
                          onClick={(e) => handleDelete(e, r)}
                          className="min-w-11 min-h-11 inline-flex items-center justify-center text-light-text-muted hover:text-primary hover:bg-blush/40 rounded-full transition-colors cursor-pointer"
                          title="Delete review"
                          aria-label="Delete review"
                        >
                          <FiTrash2 size={16} />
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

      {/* Details modal */}
      <Modal
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        title="Review Details"
        size="sm"
      >
        {selectedReview && (
          <div className="space-y-4 text-xs text-left">
            <div className="flex justify-between items-center">
              <div>
                <strong className="block text-light-text-main">{selectedReview.userName}</strong>
                <span className="text-[10px] text-light-text-muted">
                  {formatDate(selectedReview.date)}
                </span>
              </div>
              <div className="flex text-primary gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span
                    key={i}
                    className={i < selectedReview.rating ? "opacity-100" : "opacity-30"}
                  >
                    ★
                  </span>
                ))}
              </div>
            </div>
            <p className="p-4 border rounded-2xl bg-bg-warm/30 italic text-light-text-main font-serif">
              "{selectedReview.comment}"
            </p>
            <div className="flex justify-end pt-2">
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
    </div>
  );
};

export default AdminReviewsPage;
