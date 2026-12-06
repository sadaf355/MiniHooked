import React from "react";
import { Link } from "react-router-dom";
import { FiHeart, FiStar } from "react-icons/fi";
import { useCart, useWishlist, useNotification } from "../hooks";
import { formatPrice } from "../utils/formatters";
import { cn } from "../utils/cn";

export const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { showSuccess } = useNotification();

  const { id, name, category, price, image, inStock, rating, reviewCount, isFeatured } = product;
  const wishlisted = isInWishlist(id);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock) return;
    addToCart(product, 1);
    showSuccess(`Added "${name}" to your cart!`);
  };

  const handleWishlistToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
    showSuccess(
      wishlisted ? `Removed "${name}" from your wishlist.` : `Saved "${name}" to your wishlist!`,
    );
  };

  return (
    <div className="group flex flex-col h-full text-left rounded-3xl bg-bg-warm dark:bg-dark-surface border border-light-border/75 dark:border-dark-border p-3 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
      <Link to={`/product/${id}`} className="flex flex-col flex-1 focus-visible:outline-none">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl bg-blush knit dark:bg-dark-surface-hover">
          {image ? (
            <img
              src={image}
              alt={name}
              width={400}
              height={500}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
            />
          ) : (
            <div
              className="h-full w-full grid place-items-center text-5xl font-serif text-ink/70 dark:text-blush select-none"
              aria-label={`${name} image unavailable`}
            >
              {(name || "?").slice(0, 1).toUpperCase()}
            </div>
          )}

          {isFeatured && inStock && (
            <span className="absolute left-3 top-3 rounded-full bg-primary px-3 py-1 text-xs font-bold text-[#fbf6ee] shadow-xs">
              Favourite
            </span>
          )}

          <button
            type="button"
            onClick={handleWishlistToggle}
            className="absolute top-2.5 right-2.5 z-10 w-11 h-11 rounded-full bg-bg-warm/95 dark:bg-dark-bg/90 border border-light-border/60 dark:border-dark-border flex items-center justify-center text-light-text-main hover:text-primary transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer"
            aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={wishlisted}
          >
            <FiHeart className={cn(wishlisted && "fill-primary text-primary")} size={18} />
          </button>

          {!inStock && (
            <div className="absolute inset-0 bg-ink/45 flex items-center justify-center">
              <span className="bg-bg-warm dark:bg-dark-surface text-light-text-main text-xs font-bold px-4 py-2 rounded-full uppercase tracking-wider">
                Sold out
              </span>
            </div>
          )}
        </div>

        <div className="pt-3.5 px-1 flex flex-col flex-1">
          {category && (
            <span className="text-[11px] font-bold text-highlight uppercase tracking-[0.12em] mb-1">
              {category}
            </span>
          )}
          <h3 className="text-base md:text-lg font-serif font-normal text-light-text-main group-hover:text-primary transition-colors line-clamp-2 leading-snug">
            {name}
          </h3>
          <div className="mt-auto pt-2 flex items-baseline justify-between gap-2">
            <span className="text-lg font-sans font-bold text-light-text-main">
              {formatPrice(price)}
            </span>
            {reviewCount > 0 && (
              <span className="flex items-center gap-1 text-xs font-medium text-light-text-muted">
                <FiStar className="fill-primary text-primary" size={13} />
                {rating?.toFixed(1)} ({reviewCount})
              </span>
            )}
          </div>
        </div>
      </Link>

      <button
        type="button"
        onClick={handleAddToCart}
        disabled={!inStock}
        className={cn(
          "mt-3.5 min-h-11 w-full rounded-full border-[1.5px] text-sm font-bold transition-all duration-200 active:scale-[0.98] cursor-pointer",
          inStock
            ? "border-light-text-main text-light-text-main hover:bg-primary hover:border-primary hover:text-[#fbf6ee]"
            : "border-light-border text-light-text-muted cursor-not-allowed opacity-60",
        )}
      >
        {inStock ? "Add to cart" : "Sold out"}
      </button>
    </div>
  );
};
