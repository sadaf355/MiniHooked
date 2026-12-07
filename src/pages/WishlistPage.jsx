import React from "react";
import { usePageTitle } from "../hooks/usePageTitle";
import { Link } from "react-router-dom";
import { useWishlist } from "../hooks";
import { Button, EmptyState, PageBanner, ProductCard } from "../components";
import { FiHeart } from "react-icons/fi";
import { cn } from "../utils/cn";

export const WishlistPage = () => {
  usePageTitle("Wishlist");
  const { wishlistItems, loading } = useWishlist();

  return (
    <div className="site-container py-8 md:py-12 space-y-8">
      <PageBanner
        align="center"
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

      {loading ? (
        <div className="py-12 text-center text-sm text-light-text-muted">Loading wishlist…</div>
      ) : wishlistItems.length === 0 ? (
        <EmptyState
          icon={<FiHeart size={40} />}
          title="Your Wishlist is Empty"
          description="Save your favourite handmade pieces here so you can easily find and add them to your cart later."
          action={
            <Link to="/shop">
              <Button variant="primary">Explore Boutique</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 min-[340px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-[14px] gap-y-[34px] lg:gap-x-6 lg:gap-y-10 items-start">
          {wishlistItems.map((product, idx) => (
            <div
              key={product.id || product.variantId || idx}
              className={cn(
                idx % 2 === 1 && "min-[340px]:mt-[26px] md:mt-0 lg:mt-[30px]",
                idx % 3 === 1 && "md:mt-[30px] lg:mt-0",
              )}
            >
              <ProductCard
                product={{
                  ...product,
                  image: product.image || product.images?.[0],
                }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
export default WishlistPage;
