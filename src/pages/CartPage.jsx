import React, { useState, useMemo, useEffect } from "react";
import { usePageTitle } from "../hooks/usePageTitle";
import { Link, useNavigate } from "react-router-dom";
import { useCart, useWishlist, useNotification, useSettings, useAuth } from "../hooks";
import { Button, EmptyState, PageBanner } from "../components";
import { FiTrash2, FiShoppingCart, FiArrowRight, FiCheck } from "react-icons/fi";
import { formatPrice, productPath } from "../utils/formatters";
import { cn } from "../utils/cn";

export const CartPage = () => {
  usePageTitle("Your cart");
  const { cartItems, removeFromCart, updateQuantity, cartSubtotal, shipping, tax } = useCart();
  const { settings } = useSettings();

  const { toggleWishlist, isInWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();
  const { showSuccess, showError } = useNotification();
  const navigate = useNavigate();

  // Coupon states
  const [couponCode, setCouponCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [activeCoupon, setActiveCoupon] = useState("");
  const [couponError, setCouponError] = useState("");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (!couponCode) return;
    setCouponError("");

    const code = couponCode.trim().toUpperCase();

    if (code === "WELCOME10" || code === "COZYSTITCH") {
      setAppliedDiscount(0.07); // ~7% discount matching image mockup
      setActiveCoupon(code);
      showSuccess(`Coupon code "${code}" applied!`);
      setCouponCode("");
    } else {
      setCouponError("Invalid coupon code.");
      showError("Invalid coupon code.");
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedDiscount(0);
    setActiveCoupon("");
  };

  // Free shipping threshold progress bar logic from Store Settings
  const threshold = Number(settings?.freeShippingAbove ?? 1000);
  const isFreeShipping = threshold <= 0 || cartSubtotal >= threshold;
  const awayAmount = Math.max(0, threshold - cartSubtotal);
  const progressPercent = threshold > 0 ? Math.min((cartSubtotal / threshold) * 100, 100) : 100;

  // Calculations matching backend / checkout settings
  const discountAmount = Math.round(cartSubtotal * appliedDiscount);
  const discountedSubtotal = cartSubtotal - discountAmount;
  const finalShipping = Number(shipping ?? (isFreeShipping ? 0 : settings?.shippingCharge ?? 70));
  const finalTotal = discountedSubtotal + finalShipping + Number(tax ?? 0);

  return (
    <div className="site-container py-8 md:py-12 text-left space-y-8">
      <PageBanner
        align="center"
        breadcrumbs={[{ label: "Cart", path: "/cart" }]}
        eyebrow="Review items"
        title="My"
        accent="cart"
        subtitle={`${cartItems.reduce((acc, item) => acc + item.quantity, 0)} ${cartItems.reduce((acc, item) => acc + item.quantity, 0) === 1 ? "item" : "items"}`}
      />

      {cartItems.length === 0 ? (
        <EmptyState
          icon={<FiShoppingCart size={42} />}
          title="Your Cart is Empty"
          description="Add handmade pieces from the shop to get started."
          action={
            <Link to="/shop" className="inline-block">
              <Button variant="primary">Browse shop</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: PRODUCTS TABLE & THRESHOLD & FOOTER BADGES */}
          <div className="lg:col-span-8 space-y-6 min-w-0">
            {/* Mobile Stacked Cart Cards (no sideways scroll on phones) */}
            <div className="md:hidden space-y-4">
              {cartItems.map(({ product, quantity }) => {
                const liked = isInWishlist(product.id);
                return (
                  <div
                    key={product.id}
                    className="bg-cream dark:bg-dark-surface border-2 border-dashed border-cherry/33 dark:border-dark-border rounded-[22px] p-4 space-y-3"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-20 h-20 rounded-[14px] overflow-hidden bg-oat knit border border-light-border shrink-0 flex items-center justify-center">
                        {product.images?.[0] ? (
                          <img
                            src={product.images[0]}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="font-serif font-bold text-lg text-walnut dark:text-dark-text-main">
                            {(product.name || "M").slice(0, 1).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0 space-y-1">
                        <h4 className="font-serif italic font-medium text-base text-light-text-main break-words leading-snug">
                          <Link
                            to={productPath(product) || "/shop"}
                            className="hover:text-cherry dark:hover:text-[#f27a8b] transition-colors"
                          >
                            {product.name}
                          </Link>
                        </h4>
                        <span className="text-xs text-light-text-muted capitalize block">
                          {product.category}
                        </span>
                        <div className="flex items-center justify-between gap-2 pt-0.5">
                          <span className="text-xs font-bold text-walnut dark:text-dark-text-main inline-flex items-center gap-1">
                            <FiCheck size={12} className="text-cherry dark:text-[#f27a8b]" /> In Stock
                          </span>
                          <span className="font-serif font-bold text-base text-cherry dark:text-[#f27a8b]">
                            {formatPrice(product.price * quantity)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-dashed border-cherry/20 dark:border-dark-border">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          aria-label="Decrease quantity"
                          className="min-w-11 min-h-11 inline-flex items-center justify-center cursor-pointer"
                        >
                          <span className="w-9 h-9 rounded-full bg-blush hover:bg-blush-soft text-walnut font-bold inline-flex items-center justify-center">
                            -
                          </span>
                        </button>
                        <span className="w-7 text-center font-bold text-light-text-main text-sm">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          aria-label="Increase quantity"
                          className="min-w-11 min-h-11 inline-flex items-center justify-center cursor-pointer"
                        >
                          <span className="w-9 h-9 rounded-full bg-blush hover:bg-blush-soft text-walnut font-bold inline-flex items-center justify-center">
                            +
                          </span>
                        </button>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            if (!isAuthenticated) {
                              showError("Please create an account or sign in to save items to your wishlist.");
                              navigate("/register", { state: { from: "/cart" } });
                              return;
                            }
                            toggleWishlist({
                              ...product,
                              id: product.productId || product.id,
                              productId: product.productId || product.id,
                              variants: [{ id: product.variantId || product.id }],
                            });
                          }}
                          className="min-h-11 px-2 text-xs font-bold text-cherry dark:text-[#f27a8b] hover:underline cursor-pointer"
                        >
                          {liked ? "Saved" : "Save"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            removeFromCart(product.id);
                            showSuccess(`Removed "${product.name}"`);
                          }}
                          className="text-light-text-muted hover:text-primary min-w-11 min-h-11 inline-flex items-center justify-center rounded-full transition-colors cursor-pointer"
                          title="Delete Item"
                          aria-label={`Remove ${product.name}`}
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table Container */}
            <div className="hidden md:block w-full max-w-full overflow-x-auto bg-cream dark:bg-dark-surface border-2 border-dashed border-cherry/33 dark:border-dark-border rounded-[26px] shadow-xs">
              <table className="w-full min-w-[520px] text-left border-collapse">
                <thead>
                  <tr className="bg-ivory/70 dark:bg-dark-bg/40 border-b-2 border-dashed border-cherry/20 dark:border-dark-border text-[11px] uppercase tracking-wider font-bold text-light-text-muted">
                    <th className="p-4 pl-6">Product</th>
                    <th className="p-4 text-center">Price</th>
                    <th className="p-4 text-center">Quantity</th>
                    <th className="p-4 text-right pr-6">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-dashed divide-cherry/15 dark:divide-dark-border/50">
                  {cartItems.map(({ product, quantity }) => {
                    const liked = isInWishlist(product.id);
                    return (
                      <tr key={product.id} className="hover:bg-bg-soft/20 dark:hover:bg-dark-surface-hover/40 transition-colors">
                        {/* Product Detail columns */}
                        <td className="p-4 pl-6 flex items-start gap-4">
                          <div className="w-16 h-16 rounded-[14px] overflow-hidden bg-oat knit border border-light-border flex-shrink-0 flex items-center justify-center">
                            {product.images?.[0] ? (
                              <img
                                src={product.images[0]}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="font-serif font-bold text-lg text-walnut dark:text-dark-text-main">
                                {(product.name || "M").slice(0, 1).toUpperCase()}
                              </span>
                            )}
                          </div>
                          <div className="space-y-1 min-w-0">
                            <h4 className="font-serif italic font-medium text-sm md:text-base text-light-text-main line-clamp-1">
                              <Link
                                to={productPath(product) || "/shop"}
                                className="hover:text-cherry dark:hover:text-[#f27a8b] transition-colors"
                              >
                                {product.name}
                              </Link>
                            </h4>
                            <span className="text-[11px] text-light-text-muted capitalize block">
                              {product.category}
                            </span>

                            {/* Stock Indicator */}
                            <span className="text-[11px] text-walnut dark:text-dark-text-main font-bold inline-flex items-center gap-1">
                              <FiCheck size={11} className="text-cherry dark:text-[#f27a8b]" /> In Stock
                            </span>

                            {/* Wishlist Link */}
                            <button
                              type="button"
                              onClick={() => {
                                if (!isAuthenticated) {
                                  showError("Please create an account or sign in to save items to your wishlist.");
                                  navigate("/register", { state: { from: "/cart" } });
                                  return;
                                }
                                toggleWishlist({
                                  ...product,
                                  id: product.productId || product.id,
                                  productId: product.productId || product.id,
                                  variants: [{ id: product.variantId || product.id }],
                                });
                              }}
                              className="min-h-11 block text-xs font-bold text-cherry dark:text-[#f27a8b] hover:underline cursor-pointer text-left"
                            >
                              {liked ? "Saved in Wishlist" : "Move to Wishlist"}
                            </button>
                          </div>
                        </td>

                        {/* Price formatted in INR */}
                        <td className="p-4 text-center font-mono text-xs font-semibold text-light-text-main">
                          {formatPrice(product.price)}
                        </td>

                        {/* Quantity controls */}
                        <td className="p-4">
                          <div className="flex items-center justify-center">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => updateQuantity(product.id, quantity - 1)}
                                aria-label="Decrease quantity"
                                className="min-w-11 min-h-11 inline-flex items-center justify-center cursor-pointer"
                              >
                                <span className="w-9 h-9 rounded-full bg-blush hover:bg-blush-soft text-walnut font-bold inline-flex items-center justify-center">
                                  -
                                </span>
                              </button>
                              <span className="w-7 text-center font-bold text-light-text-main text-sm">
                                {quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(product.id, quantity + 1)}
                                aria-label="Increase quantity"
                                className="min-w-11 min-h-11 inline-flex items-center justify-center cursor-pointer"
                              >
                                <span className="w-9 h-9 rounded-full bg-blush hover:bg-blush-soft text-walnut font-bold inline-flex items-center justify-center">
                                  +
                                </span>
                              </button>
                            </div>
                          </div>
                        </td>

                        {/* Line totals & Delete trash icon */}
                        <td className="p-4 text-right pr-6">
                          <div className="flex items-center justify-end gap-2">
                            <span className="font-serif font-normal text-xs md:text-sm text-light-text-main whitespace-nowrap">
                              {formatPrice(product.price * quantity)}
                            </span>

                            <button
                              onClick={() => {
                                removeFromCart(product.id);
                                showSuccess(`Removed "${product.name}"`);
                              }}
                              className="text-light-text-muted hover:text-primary min-w-11 min-h-11 inline-flex items-center justify-center rounded-full transition-colors cursor-pointer"
                              title="Delete Item"
                              aria-label={`Remove ${product.name}`}
                            >
                              <FiTrash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Free Shipping Progress bar banner */}
            <div className="bg-cream border-2 border-dashed border-cherry/33 dark:border-dark-border dark:bg-dark-surface rounded-[26px] p-5 shadow-xs space-y-2.5">
              <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-light-text-muted">
                <span className="flex items-center gap-1.5">
                  🚚{" "}
                  {isFreeShipping
                    ? "Congratulations! You've unlocked FREE shipping!"
                    : `You are ${formatPrice(awayAmount)} away from FREE shipping!`}
                </span>
                <span className="font-mono text-xs">{formatPrice(threshold)}</span>
              </div>
              <div className="w-full bg-oat/70 dark:bg-dark-bg rounded-full h-2.5 overflow-hidden">
                <div
                  className="bg-cherry h-full transition-all duration-500 rounded-full"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Badges footer strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-light-border/40 text-[9px] font-bold uppercase tracking-wider text-light-text-muted">
              <div className="flex items-center gap-2">
                <span>🛡️</span>
                <div className="text-left leading-normal">
                  <strong className="block text-light-text-main">Secure Payments</strong>
                  <span className="text-[8px] text-light-text-muted font-normal block">
                    100% secure and trusted
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span>🧶</span>
                <div className="text-left leading-normal">
                  <strong className="block text-light-text-main">Packed with Care</strong>
                  <span className="text-[8px] text-light-text-muted font-normal block">
                    Inspected before dispatch
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span>🎁</span>
                <div className="text-left leading-normal">
                  <strong className="block text-light-text-main">Gift Wrapping</strong>
                  <span className="text-[8px] text-light-text-muted font-normal block">
                    Available on request
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span>🎧</span>
                <div className="text-left leading-normal">
                  <strong className="block text-light-text-main">Support</strong>
                  <span className="text-[8px] text-light-text-muted font-normal block">
                    We're here to help
                  </span>
                </div>
              </div>
            </div>

            {/* Payment method strip */}
            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-light-border/40 dark:border-dark-border">
              <span className="text-[10px] font-bold uppercase tracking-wider text-light-text-muted">
                We Accept
              </span>
              <div className="flex flex-wrap gap-2 text-xs font-bold text-light-text-main">
                <span className="px-3 py-1 border border-light-border dark:border-dark-border rounded-full bg-bg-soft dark:bg-dark-surface font-serif">
                  UPI (QR & Apps)
                </span>
              </div>
              <span className="text-[11px] text-light-text-muted italic sm:ml-auto">
                Verified directly after transfer.
              </span>
            </div>
          </div>

          {/* RIGHT COLUMN: ORDER SUMMARY & CHECKOUT ACTIONS */}
          <div className="lg:col-span-4 space-y-6">
            {/* Summary Details */}
            <div className="p-6 border-2 border-dashed border-cherry/33 dark:border-dark-border rounded-[26px] bg-cream dark:bg-dark-surface shadow-xs space-y-5">
              <h3 className="font-serif font-bold text-[22px] text-light-text-main border-b-2 border-dashed border-cherry/20 pb-3.5 flex items-center justify-between dark:border-dark-border">
                Order Summary <span>📋</span>
              </h3>

              <div className="space-y-3.5 text-sm text-light-text-muted">
                <div className="flex justify-between">
                  <span>
                    Subtotal ({cartItems.reduce((acc, item) => acc + item.quantity, 0)} items)
                  </span>
                  <span className="font-bold text-light-text-main">
                    {formatPrice(cartSubtotal)}
                  </span>
                </div>

                {activeCoupon && (
                  <div className="flex justify-between text-walnut dark:text-dark-text-main font-bold items-center">
                    <span className="inline-flex items-center gap-1 bg-blush text-walnut px-3 py-0.5 rounded-full text-xs">
                      {activeCoupon}{" "}
                      <button
                        type="button"
                        onClick={handleRemoveCoupon}
                        aria-label="Remove coupon"
                        className="min-w-11 min-h-11 -my-2 -mr-2 inline-flex items-center justify-center hover:scale-110 cursor-pointer"
                      >
                        ×
                      </button>
                    </span>
                    <span className="text-cherry dark:text-[#f27a8b]">-{formatPrice(discountAmount)}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="font-bold text-light-text-main">
                    {finalShipping === 0 ? "Free Shipping" : formatPrice(finalShipping)}
                  </span>
                </div>
              </div>

              {/* Total block with 3px solid walnut top border & Lora 700 26px */}
              <div className="pt-4 border-t-[3px] border-walnut dark:border-dark-text-main flex justify-between items-baseline">
                <span className="font-serif font-bold text-[22px] text-light-text-main">Total</span>
                <span className="font-serif font-bold text-[26px] text-cherry dark:text-[#f27a8b]">
                  {formatPrice(finalTotal)}
                </span>
              </div>

              {/* Saved message */}
              {discountAmount > 0 && (
                <div className="bg-blush-soft text-walnut dark:bg-dark-bg dark:text-dark-text-main text-xs font-bold px-3 py-2 rounded-full border border-cherry/25 text-center select-none">
                  ✦ You saved {formatPrice(discountAmount)} on this order!
                </div>
              )}

              {/* Apply coupon code trigger */}
              <div className="border-t-2 border-dashed border-cherry/20 pt-4 dark:border-dark-border">
                <form onSubmit={handleApplyCoupon} className="flex flex-col min-[360px]:flex-row gap-2">
                  <input
                    type="text"
                    placeholder="Apply Coupon"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-1 min-w-0 min-h-11 rounded-[14px] border-2 border-walnut/20 dark:border-dark-border bg-white dark:bg-dark-bg px-3.5 py-2 text-base sm:text-sm text-light-text-main focus:border-cherry focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="min-h-11 border-2 border-walnut dark:border-dark-border hover:bg-walnut hover:text-ivory bg-transparent text-light-text-main font-bold text-xs uppercase tracking-wider px-4 rounded-full transition-colors cursor-pointer shrink-0"
                  >
                    Apply
                  </button>
                </form>
                {couponError && (
                  <p className="text-xs text-cherry dark:text-[#f27a8b] mt-1.5 font-bold">{couponError}</p>
                )}
              </div>

              {/* Checkout CTA */}
              <div className="pt-2">
                <Link to="/checkout" className="block w-full">
                  <Button variant="primary" fullWidth>
                    🔒 Proceed to Checkout
                  </Button>
                </Link>
              </div>

              {/* Estimated Delivery */}
              <div className="border-t-2 border-dashed border-cherry/20 pt-4 dark:border-dark-border text-xs font-bold text-light-text-muted space-y-1">
                <div className="flex items-center gap-1">
                  <span>📅</span> Estimated Delivery
                </div>
                <div className="text-light-text-main text-sm font-serif font-semibold">
                  4–7 business days after dispatch
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
