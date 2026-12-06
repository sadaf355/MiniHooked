import React from "react";
import { usePageTitle } from "../hooks/usePageTitle";
import { Link } from "react-router-dom";
import { useWishlist, useCart, useNotification } from "../hooks";
import { Button, EmptyState, PageBanner } from "../components";
import { FiTrash2, FiShoppingCart, FiHeart } from "react-icons/fi";
import { formatPrice } from "../utils/formatters";

export const WishlistPage = () => {
  usePageTitle("Wishlist");
  const { wishlistItems, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { showSuccess } = useNotification();

  const handleMoveToCart = (product) => {
    addToCart(product, 1);
    toggleWishlist(product); // Remove from wishlist
    showSuccess(`Moved "${product.name}" to your shopping cart!`);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-6 md:px-10 py-8 md:py-12 space-y-8">
      <PageBanner
        breadcrumbs={[{ label: "Wishlist", path: "/wishlist" }]}
        eyebrow="Saved pieces"
        title="Saved"
        accent="favourites"
        subtitle={
          wishlistItems.length > 0
            ? `${wishlistItems.length} saved ${wishlistItems.length === 1 ? "piece" : "pieces"}`
            : "Your saved handmade pieces appear here."
        }
      />

      {wishlistItems.length === 0 ? (
        <EmptyState
          icon={<FiHeart className="text-light-text-muted/60 stroke-1" size={48} />}
          title="Your Wishlist is Empty"
          description="Save your favourite handmade pieces here so you can easily find and add them to your cart later."
          action={
            <Link to="/shop">
              <Button variant="primary">Explore Boutique</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 text-left">
          {wishlistItems.map((product) => (
            <div
              key={product.id}
              className="group relative flex flex-col h-full bg-bg-warm rounded-[2rem] border border-light-border overflow-hidden shadow-xs hover:shadow-md transition-all dark:bg-dark-surface dark:border-dark-border"
            >
              {/* Product Image */}
              <div className="relative aspect-square w-full bg-blush knit overflow-hidden dark:bg-dark-surface-hover flex items-center justify-center">
                {product.images?.[0] ? (
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="h-full w-full object-cover object-center group-hover:scale-103 transition-transform duration-300"
                  />
                ) : (
                  <span className="font-serif text-4xl text-ink/60">
                    {(product.name || "M").slice(0, 1).toUpperCase()}
                  </span>
                )}

                {/* Remove button overlay */}
                <button
                  onClick={() => {
                    toggleWishlist(product);
                    showSuccess(`Removed "${product.name}" from favorites.`);
                  }}
                  className="absolute top-2.5 right-2.5 z-10 min-w-11 min-h-11 rounded-full bg-bg-warm/95 hover:bg-blush/60 text-light-text-muted hover:text-primary flex items-center justify-center transition-all shadow-xs cursor-pointer dark:bg-dark-surface/95"
                  aria-label="Remove item"
                >
                  <FiTrash2 size={14} />
                </button>
              </div>

              {/* Info panel */}
              <div className="flex flex-col flex-1 p-5">
                <span className="text-[10px] font-semibold text-primary uppercase tracking-widest mb-1">
                  {product.category}
                </span>
                <h3 className="text-base font-serif font-semibold text-light-text-main line-clamp-1 mb-2">
                  <Link
                    to={`/product/${product.id}`}
                    className="hover:text-primary transition-colors"
                  >
                    {product.name}
                  </Link>
                </h3>
                <div className="text-base font-serif font-semibold text-light-text-main mb-4">
                  {formatPrice(product.price)}
                </div>

                {/* Actions row */}
                <div className="mt-auto space-y-2">
                  <Button
                    variant="primary"
                    size="sm"
                    fullWidth
                    onClick={() => handleMoveToCart(product)}
                    disabled={!product.inStock}
                    iconLeft={<FiShoppingCart size={14} />}
                  >
                    Move to Cart
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
export default WishlistPage;
