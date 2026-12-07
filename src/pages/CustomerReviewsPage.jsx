import React, { useState, useEffect, useMemo } from "react";
import { usePageTitle } from "../hooks/usePageTitle";
import { Link, useNavigate } from "react-router-dom";
import { useProducts, useNotification, useAuth } from "../hooks";
import { ReviewService } from "../services";
import { EmptyState } from "../components";
import { formatPrice, productPath } from "../utils/formatters";

export const CustomerReviewsPage = () => {
  usePageTitle("Reviews");
  const { products } = useProducts();
  const { showSuccess, showError } = useNotification();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [selectedProductId, setSelectedProductId] = useState("");
  const [reviews, setReviews] = useState([]);
  const [isLoadingReviews, setIsLoadingReviews] = useState(false);
  const [isWriteOpen, setIsWriteOpen] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newText, setNewText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const activeProduct = useMemo(() => {
    if (selectedProductId) return products.find((p) => p.id === selectedProductId);
    return products[0] || null;
  }, [products, selectedProductId]);

  useEffect(() => {
    if (!activeProduct) return;
    setIsLoadingReviews(true);
    ReviewService.getReviews({ productId: activeProduct.id, status: "APPROVED" })
      .then(setReviews)
      .finally(() => setIsLoadingReviews(false));
  }, [activeProduct?.id]);

  const summary = useMemo(() => {
    if (reviews.length === 0)
      return {
        average: 0,
        total: 0,
        breakdown: [5, 4, 3, 2, 1].map((s) => ({ stars: s, count: 0, percent: 0 })),
      };
    const total = reviews.length;
    const average = reviews.reduce((sum, r) => sum + r.rating, 0) / total;
    const breakdown = [5, 4, 3, 2, 1].map((stars) => {
      const count = reviews.filter((r) => r.rating === stars).length;
      return { stars, count, percent: Math.round((count / total) * 100) };
    });
    return { average, total, breakdown };
  }, [reviews]);

  const handleWriteReview = async (e) => {
    e.preventDefault();
    if (!activeProduct || !newText.trim()) return;

    if (!isAuthenticated) {
      showError("Please log in to write a review.");
      navigate("/login");
      return;
    }

    setIsSubmitting(true);
    try {
      await ReviewService.addReview(activeProduct.id, { rating: newRating, comment: newText });
      showSuccess("Thank you! Your review has been submitted for moderation.");
      setIsWriteOpen(false);
      setNewText("");
      setNewRating(5);
    } catch (err) {
      showError(err.message || "Couldn't submit your review. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!activeProduct) {
    return (
      <div className="w-full max-w-3xl mx-auto px-6 py-16">
        <EmptyState
          title="No products yet"
          description="Reviews will appear here once products are added to the store."
        />
      </div>
    );
  }

  return (
    <div className="site-container py-8 md:py-12 text-left space-y-8">
      <nav aria-label="Breadcrumb" className="text-xs font-bold uppercase tracking-wider text-light-text-muted flex items-center gap-2 border-b-2 border-dashed border-cherry/20 pb-4 dark:border-dark-border">
        <Link to="/" className="hover:text-cherry transition-colors">
          Home
        </Link>
        <span>&gt;</span>
        <Link to="/shop" className="hover:text-cherry transition-colors">
          Shop
        </Link>
        <span>&gt;</span>
        <span className="text-light-text-main">Reviews</span>
      </nav>

      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-light-text-main leading-none">
            Customer <span className="it">reviews</span>
          </h1>
          <p className="text-sm text-light-text-muted mt-2">Real reviews from our customers ♡</p>
        </div>
        <button
          onClick={() => setIsWriteOpen(true)}
          className="bg-cherry hover:bg-cherry-deep text-ivory px-6 min-h-11 rounded-full text-xs font-bold uppercase tracking-wider cursor-pointer flex items-center gap-1.5 self-start sm:self-auto"
        >
          ✏️ Write a Review
        </button>
      </div>

      {isWriteOpen && (
        <form
          onSubmit={handleWriteReview}
          className="bg-cream dark:bg-dark-surface border-2 border-dashed border-cherry/33 dark:border-dark-border rounded-[26px] p-6 shadow-sm max-w-md space-y-4 text-xs"
        >
          <h3 className="font-serif font-bold text-base text-light-text-main">
            Submit Product Review
          </h3>
          <div className="space-y-1">
            <span className="block text-xs uppercase font-bold text-light-text-muted">
              Select Product
            </span>
            <select
              value={selectedProductId || activeProduct.id}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full min-h-11 bg-white dark:bg-dark-bg text-light-text-main p-2.5 text-base sm:text-sm border-2 border-walnut/20 dark:border-dark-border rounded-[14px] focus:border-cherry focus:outline-none"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <span className="block text-xs uppercase font-bold text-light-text-muted">
              Rating
            </span>
            <div className="flex gap-1 text-lg text-cherry dark:text-[#f27a8b]">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setNewRating(star)}
                  className="min-w-11 min-h-11 inline-flex items-center justify-center cursor-pointer"
                >
                  {star <= newRating ? "★" : "☆"}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1">
            <span className="block text-xs uppercase font-bold text-light-text-muted">
              Review Text
            </span>
            <textarea
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              required
              rows={3}
              className="w-full bg-white dark:bg-dark-bg text-light-text-main p-3 text-base sm:text-sm border-2 border-walnut/20 dark:border-dark-border rounded-[14px] focus:border-cherry focus:outline-none"
            />
          </div>
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={() => setIsWriteOpen(false)}
              className="min-h-11 border-2 border-walnut/20 dark:border-dark-border px-4 py-2 rounded-full uppercase font-bold text-xs cursor-pointer bg-white dark:bg-dark-bg text-light-text-main"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="min-h-11 bg-cherry text-ivory px-5 py-2 rounded-full uppercase font-bold text-xs cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? "Submitting..." : "Submit"}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          <div className="p-5 border-2 border-dashed border-cherry/33 bg-cream rounded-[26px] dark:bg-dark-surface dark:border-dark-border shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-[14px] overflow-hidden border border-walnut/15 bg-oat flex-shrink-0">
                <img
                  src={activeProduct.images?.[0]}
                  alt={activeProduct.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="text-left space-y-0.5">
                <h4 className="font-serif italic font-medium text-base text-light-text-main truncate">
                  {activeProduct.name}
                </h4>
                <div className="flex items-center gap-1.5 text-xs text-cherry dark:text-[#f27a8b] font-bold">
                  <span>★</span>
                  <span>{summary.average.toFixed(1)}</span>
                  <span className="text-[11px] text-light-text-muted font-normal">
                    ({summary.total} reviews)
                  </span>
                </div>
              </div>
            </div>
            <div className="text-right flex items-center gap-4 self-end sm:self-auto">
              <span className="font-serif font-bold text-lg text-cherry dark:text-[#f27a8b]">
                {formatPrice(activeProduct.price)}
              </span>
              <button
                onClick={() => {
                  const target = productPath(activeProduct);
                  if (target) navigate(target);
                }}
                className="min-h-11 border-2 border-walnut dark:border-dark-border hover:bg-walnut hover:text-ivory text-light-text-main text-xs font-bold uppercase tracking-wider px-5 py-2 rounded-full cursor-pointer transition-colors"
              >
                View Product
              </button>
            </div>
          </div>

          <div className="space-y-4 text-left">
            {isLoadingReviews ? (
              <p className="text-xs text-light-text-muted text-center py-10">Loading reviews...</p>
            ) : reviews.length === 0 ? (
              <EmptyState
                title="No reviews yet"
                description="Be the first to share your thoughts on this product."
              />
            ) : (
              reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-6 border-2 border-dashed border-cherry/33 bg-cream rounded-[26px] dark:bg-dark-surface dark:border-dark-border shadow-2xs space-y-4"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blush text-walnut flex items-center justify-center font-bold text-sm">
                        {rev.userName?.[0] || "?"}
                      </div>
                      <div className="text-left space-y-0.5">
                        <strong className="text-sm font-serif text-light-text-main block">
                          {rev.userName}
                        </strong>
                        <span className="text-[11px] text-light-text-muted">
                          {new Date(rev.date).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex text-cherry dark:text-[#f27a8b] text-xs">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span key={i}>{i < rev.rating ? "★" : "☆"}</span>
                    ))}
                  </div>

                  <p className="text-sm text-light-text-muted leading-relaxed font-normal">
                    {rev.comment}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="p-6 border-2 border-dashed border-cherry/33 bg-cream dark:bg-dark-surface dark:border-dark-border rounded-[26px] shadow-xs space-y-5">
            <h3 className="font-serif font-bold text-base text-light-text-main border-b-2 border-dashed border-cherry/20 pb-3.5 dark:border-dark-border">
              Rating Summary
            </h3>

            <div className="text-center space-y-2">
              <span className="text-5xl font-serif font-bold text-light-text-main block">
                {summary.average.toFixed(1)}
              </span>
              <div className="flex justify-center text-cherry dark:text-[#f27a8b] text-lg">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i}>{i < Math.round(summary.average) ? "★" : "☆"}</span>
                ))}
              </div>
              <span className="text-xs text-light-text-muted font-semibold block">
                Based on {summary.total} reviews
              </span>
            </div>

            <div className="space-y-2 pt-2 text-xs text-light-text-muted font-bold">
              {summary.breakdown.map((row) => (
                <div key={row.stars} className="flex items-center gap-3.5">
                  <span className="w-6 text-right">{row.stars} ★</span>
                  <div className="flex-1 bg-oat/50 dark:bg-dark-bg rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-cherry h-full rounded-full"
                      style={{ width: `${row.percent}%` }}
                    />
                  </div>
                  <span className="w-6 text-right font-normal font-mono">{row.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerReviewsPage;
