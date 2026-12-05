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
    <div className="group flex flex-col h-full text-left">
      <Link to={`/product/${id}`} className="flex flex-col flex-1">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[1.4rem] bg-blush knit dark:bg-dark-surface-hover">
          {image ? (
            <img
              src={image}
              alt={name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div
              className="h-full w-full grid place-items-center text-5xl font-serif text-primary/60"
              aria-label={`${name} image unavailable`}
            >
              {(name || "?").slice(0, 1).toUpperCase()}
            </div>
          )}

          {isFeatured && inStock && (
            <span className="absolute left-3 top-3 rounded-full bg-primary px-3 py-1 text-xs font-bold text-white">
              Favourite
            </span>
          )}

          <button
            type="button"
            onClick={handleWishlistToggle}
            className="absolute top-2 right-2 z-10 w-11 h-11 rounded-full bg-bg-warm flex items-center justify-center text-light-text-main hover:text-primary transition-colors cursor-pointer dark:bg-dark-surface"
            aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={wishlisted}
          >
            <FiHeart className={cn(wishlisted && "fill-primary text-primary")} size={19} />
          </button>

          {!inStock && (
            <div className="absolute inset-0 bg-ink/45 flex items-center justify-center">
              <span className="bg-bg-warm text-light-text-main text-xs font-bold px-4 py-2 rounded-full uppercase tracking-wider">
                Sold out
              </span>
            </div>
          )}
        </div>

        <div className="pt-3.5 flex flex-col flex-1">
          {category && (
            <span className="text-xs font-bold text-highlight dark:text-sage-soft uppercase tracking-[0.1em] mb-1">
              {category}
            </span>
          )}
          <h3 className="text-base md:text-[17px] font-sans font-medium text-light-text-main group-hover:text-primary transition-colors line-clamp-2">
            {name}
          </h3>
          <div className="mt-1 flex items-center justify-between gap-2">
            <span className="text-base text-light-text-muted">{formatPrice(price)}</span>
            {reviewCount > 0 ? (
              <span className="flex items-center gap-1 text-sm text-light-text-muted">
                <FiStar className="fill-primary text-primary" size={14} />
                {rating?.toFixed(1)} ({reviewCount})
              </span>
            ) : (
              <span className="text-xs text-light-text-muted">No reviews yet</span>
            )}
          </div>
        </div>
      </Link>

      <button
        onClick={handleAddToCart}
        disabled={!inStock}
        className={cn(
          "mt-3 min-h-11 w-full rounded-full border-[1.5px] text-sm font-bold transition-colors cursor-pointer",
          inStock
            ? "border-light-text-main text-light-text-main hover:bg-light-text-main hover:text-bg-warm"
            : "border-light-border text-light-text-muted cursor-not-allowed opacity-60",
        )}
      >
        {inStock ? "Add to cart" : "Unavailable"}
      </button>
    </div>
  );
};
