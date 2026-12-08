import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { FiHeart, FiStar } from "react-icons/fi";
import { useCart, useWishlist, useNotification, useAuth } from "../hooks";
import { formatPrice, productPath } from "../utils/formatters";
import { cn } from "../utils/cn";

export const ProductCard = ({ product, className, onRemoveUnavailable }) => {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();
  const { showSuccess, showError } = useNotification();
  const navigate = useNavigate();
  const location = useLocation();

  const {
    id,
    name,
    category,
    price,
    image,
    images,
    inStock,
    rating,
    reviewCount,
    isFeatured,
    newArrival,
    isUnavailable,
  } = product;
  const href = productPath(product);
  const resolvedImage = image || images?.[0];
  const resolvedId = product.productId || id;
  const wishlisted = isInWishlist(resolvedId);

  if (isUnavailable || !href) {
    return (
      <div
        className={cn(
          "flex flex-col h-full text-left rounded-[20px] border-2 border-dashed border-cherry/33 dark:border-dark-border bg-cream dark:bg-dark-surface p-4 justify-between gap-4",
          className,
        )}
      >
        <div className="aspect-square w-full rounded-[14px] bg-oat knit dark:bg-dark-bg flex flex-col items-center justify-center text-center p-4">
          <span className="text-xs font-bold uppercase tracking-wider text-cherry dark:text-[#f27a8b] mb-1">
            No longer available
          </span>
          <p className="font-serif italic font-medium text-base text-light-text-main line-clamp-2">
            {name || "Saved piece"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (onRemoveUnavailable) {
              onRemoveUnavailable(product);
            } else {
              toggleWishlist(product);
              showSuccess(`Removed "${name || "item"}" from your wishlist.`);
            }
          }}
          className="min-h-11 w-full rounded-full border-2 border-walnut dark:border-dark-border text-light-text-main hover:bg-walnut hover:text-ivory text-sm font-bold transition-colors cursor-pointer"
        >
          Remove
        </button>
      </div>
    );
  }

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock) return;
    if (!isAuthenticated) {
      showError("Please create an account or sign in to add items to your cart.");
      navigate("/register", { state: { from: location.pathname + location.search } });
      return;
    }
    const ok = await addToCart(product, 1);
    if (ok) {
      showSuccess(`Added "${name}" to your cart!`);
    }
  };

  const handleWishlistToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      showError("Please create an account or sign in to save items to your wishlist.");
      navigate("/register", { state: { from: location.pathname + location.search } });
      return;
    }
    toggleWishlist(product);
    showSuccess(
      wishlisted ? `Removed "${name}" from your wishlist.` : `Saved "${name}" to your wishlist!`,
    );
  };

  return (
    <div className={cn("group flex flex-col h-full text-left relative", className)}>
      {/* Top-left Wishlist Heart (44px tap target, kept outside Link for valid semantics) */}
      <button
        type="button"
        onClick={handleWishlistToggle}
        className="absolute top-2.5 left-2.5 z-30 w-11 h-11 rounded-full bg-cream/90 dark:bg-dark-bg/90 border border-walnut/15 dark:border-dark-border flex items-center justify-center text-light-text-main hover:text-cherry dark:hover:text-[#f27a8b] transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer"
        aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        aria-pressed={wishlisted}
      >
        <FiHeart className={cn(wishlisted && "fill-cherry text-cherry dark:fill-[#f27a8b] dark:text-[#f27a8b]")} size={18} />
      </button>

      <Link to={href} className="flex flex-col flex-1 focus-visible:outline-none">
        {/* Image box with tilt on hover and overhanging price tag */}
        <div className="relative aspect-square w-full transition-transform duration-[350ms] ease-out group-hover:-rotate-2 group-hover:scale-[1.02]">
          <div className="relative h-full w-full overflow-hidden rounded-[20px] bg-oat knit dark:bg-dark-surface stitch-photo-frame shadow-xs">
            {resolvedImage ? (
              <img
                src={resolvedImage}
                alt={name}
                width={500}
                height={500}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-center scale-[1.04]"
              />
            ) : (
              <div
                className="h-full w-full grid place-items-center text-5xl font-serif font-bold text-walnut dark:text-dark-text-main select-none"
                aria-label={`${name} image unavailable`}
              >
                {(name || "?").slice(0, 1).toUpperCase()}
              </div>
            )}

            {/* Favourite / New Badge pill (only when real data) */}
            {(isFeatured || newArrival) && inStock && (
              <span
                className={cn(
                  "absolute bottom-3.5 left-3.5 z-10 rounded-full px-3 py-1 text-xs font-bold shadow-xs",
                  isFeatured ? "bg-cherry text-ivory" : "bg-walnut text-ivory",
                )}
              >
                {isFeatured ? "Favourite" : "New"}
              </span>
            )}

            {/* Sold Out Overlay */}
            {!inStock && (
              <div className="absolute inset-0 z-10 bg-walnut/55 flex items-center justify-center">
                <span className="bg-cream text-walnut text-xs font-bold px-4 py-2 rounded-full uppercase tracking-wider">
                  Sold out
                </span>
              </div>
            )}
          </div>

          {/* Overhanging Cherry Price Tag */}
          <span
            className="absolute -top-3 right-[14px] z-20 bg-cherry text-ivory font-bold text-[15px] leading-none rotate-[4deg] shadow-sm select-none"
            style={{
              padding: "16px 14px 8px 24px",
              clipPath: "polygon(14px 0, 100% 0, 100% 100%, 14px 100%, 0 50%)",
            }}
          >
            <span
              aria-hidden="true"
              className="absolute left-[12px] top-1/2 -translate-y-1/2 w-[7px] h-[7px] rounded-full bg-ivory"
            />
            {formatPrice(price)}
          </span>
        </div>

        {/* Name & Category */}
        <div className="mt-[14px] flex flex-col flex-1 min-w-0">
          <h3 className="font-serif italic font-medium text-[17px] sm:text-[18px] md:text-[21px] text-light-text-main [@media(hover:hover)]:group-hover:text-cherry dark:[@media(hover:hover)]:group-hover:text-[#f27a8b] transition-colors line-clamp-2 leading-snug break-words">
            {name}
          </h3>
          <div className="mt-1 flex items-center justify-between gap-2 text-[14px] text-light-text-muted min-w-0">
            {category && <span className="truncate">{category}</span>}
            {reviewCount > 0 && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold">
                <FiStar className="fill-cherry text-cherry dark:fill-[#f27a8b] dark:text-[#f27a8b]" size={13} />
                {rating?.toFixed(1)} ({reviewCount})
              </span>
            )}
          </div>
        </div>
      </Link>

      {/* Outline pill Add to cart button (44px high) */}
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={!inStock}
        className={cn(
          "mt-3.5 min-h-11 w-full rounded-full border-2 text-sm font-bold transition-all duration-200 active:scale-[0.98] cursor-pointer",
          inStock
            ? "border-walnut dark:border-dark-border text-light-text-main hover:bg-walnut hover:text-ivory dark:hover:bg-ivory dark:hover:text-walnut"
            : "border-light-border text-light-text-muted cursor-not-allowed opacity-60",
        )}
      >
        {inStock ? "Add to cart" : "Sold out"}
      </button>
    </div>
  );
};
