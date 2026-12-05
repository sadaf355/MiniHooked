import React, { useState, useMemo, useEffect } from "react";
import { usePageTitle } from "../hooks/usePageTitle";
import { Link } from "react-router-dom";
import { useCart, useWishlist, useNotification, useSettings } from "../hooks";
import { Button } from "../components";
import { FiTrash2, FiShoppingCart, FiArrowRight, FiCheck } from "react-icons/fi";
import { formatPrice } from "../utils/formatters";
import { cn } from "../utils/cn";

export const CartPage = () => {
  usePageTitle("Your cart");
  const { cartItems, removeFromCart, updateQuantity, cartSubtotal, shipping, tax } = useCart();
  const { settings } = useSettings();

  const { toggleWishlist, isInWishlist } = useWishlist();
  const { showSuccess, showError } = useNotification();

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
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-12 py-10 text-left space-y-8">
      {/* Header */}
      <div className="border-b border-light-border pb-4 dark:border-dark-border">
        <div className="text-xs font-semibold text-light-text-muted flex items-center gap-1.5 mb-2">
          <Link to="/" className="min-h-11 inline-flex items-center hover:text-primary transition-colors">
            Home
          </Link>
          <span>&gt;</span>
          <span className="text-light-text-main font-bold">Cart</span>
        </div>
        <h1 className="text-3xl font-serif font-normal text-light-text-main flex items-center gap-1.5">
          My Cart
        </h1>
      </div>

      {cartItems.length === 0 ? (
        <div className="text-center py-20 bg-bg-soft/40 dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-3xl p-6 shadow-xs max-w-lg mx-auto space-y-4">
          <span className="text-5xl block select-none">🛒</span>
          <h3 className="text-lg font-serif font-normal text-light-text-main">
            Your Cart is Empty
          </h3>
          <p className="text-xs text-light-text-muted">
            Looks like you haven't added any crochet loop items yet.
          </p>
          <Link to="/shop" className="inline-block mt-4">
            <button className="bg-primary hover:bg-primary-hover text-[#fbf6ee] px-6 min-h-11 rounded-full text-xs font-bold uppercase cursor-pointer">
              Browse Shop
            </button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: PRODUCTS TABLE & THRESHOLD & FOOTER BADGES */}
          <div className="lg:col-span-8 space-y-6 min-w-0">
            {/* Table Container */}
            <div className="w-full max-w-full overflow-x-auto bg-bg-warm dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-3xl shadow-xs">
              <table className="w-full min-w-[520px] text-left border-collapse">
                <thead>
                  <tr className="bg-bg-soft/60 dark:bg-dark-bg/40 border-b border-light-border dark:border-dark-border text-[10px] uppercase tracking-wider font-bold text-light-text-muted">
                    <th className="p-4 pl-6">Product</th>
                    <th className="p-4 text-center">Price</th>
                    <th className="p-4 text-center">Quantity</th>
                    <th className="p-4 text-right pr-6">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-border/40 dark:divide-dark-border/40">
                  {cartItems.map(({ product, quantity }) => {
                    const liked = isInWishlist(product.id);
                    return (
                      <tr key={product.id} className="hover:bg-bg-soft/20 dark:hover:bg-dark-surface-hover/40 transition-colors">
                        {/* Product Detail columns */}
                        <td className="p-4 pl-6 flex items-start gap-4">
                          <div className="w-16 h-16 rounded-xl overflow-hidden bg-blush knit border border-light-border flex-shrink-0 flex items-center justify-center">
                            {product.images?.[0] ? (
                              <img
                                src={product.images[0]}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="font-serif text-lg text-ink/70">
                                {(product.name || "M").slice(0, 1).toUpperCase()}
                              </span>
                            )}
                          </div>
                          <div className="space-y-1 min-w-0">
                            <h4 className="font-serif font-normal text-xs md:text-sm text-light-text-main line-clamp-1">
                              <Link
                                to={`/product/${product.productId || product.id}`}
                                className="hover:text-primary transition-colors"
                              >
                                {product.name}
                              </Link>
                            </h4>
                            <span className="text-[11px] text-light-text-muted capitalize block">
                              {product.category}
                            </span>

                            {/* Stock Indicator */}
                            <span className="text-[10px] text-highlight dark:text-sage-soft font-bold flex items-center gap-1">
                              <FiCheck size={11} /> In Stock
                            </span>

                            {/* Wishlist Link */}
                            <button
                              onClick={() =>
                                toggleWishlist({
                                  ...product,
                                  id: product.productId || product.id,
                                  productId: product.productId || product.id,
                                  variants: [{ id: product.variantId || product.id }],
                                })
                              }
                              className="min-h-11 inline-flex items-center text-xs font-semibold text-primary hover:underline cursor-pointer"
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
                            <div className="inline-flex items-center border border-light-border dark:border-dark-border bg-bg-soft/40 dark:bg-dark-bg rounded-full overflow-hidden">
                              <button
                                onClick={() => updateQuantity(product.id, quantity - 1)}
                                aria-label="Decrease quantity"
                                className="min-w-11 min-h-11 inline-flex items-center justify-center text-sm font-bold text-light-text-main hover:bg-bg-soft dark:hover:bg-dark-surface cursor-pointer"
                              >
                                -
                              </button>
                              <span className="w-7 text-center font-bold text-light-text-main text-xs">
                                {quantity}
                              </span>
                              <button
                                onClick={() => updateQuantity(product.id, quantity + 1)}
                                aria-label="Increase quantity"
                                className="min-w-11 min-h-11 inline-flex items-center justify-center text-sm font-bold text-light-text-main hover:bg-bg-soft dark:hover:bg-dark-surface cursor-pointer"
                              >
                                +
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

            {/* Free Shipping Progress bar banner matching Image 2 */}
            <div className="bg-bg-soft border border-light-border dark:border-dark-border rounded-3xl p-5 shadow-xs space-y-2">
              <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-light-text-muted">
                <span className="flex items-center gap-1.5">
                  🚚{" "}
                  {isFreeShipping
                    ? "Congratulations! You've unlocked FREE shipping! 🎉"
                    : `You are ${formatPrice(awayAmount)} away from FREE shipping!`}
                </span>
                <span className="font-mono text-xs">{formatPrice(threshold)}</span>
              </div>
              <div className="w-full bg-bg-soft/60 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-primary h-full transition-all duration-500 rounded-full"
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
            <div className="p-6 border border-light-border dark:border-dark-border rounded-3xl bg-bg-soft/40 dark:bg-dark-surface shadow-xs space-y-5">
              <h3 className="font-serif font-normal text-base text-light-text-main border-b border-light-border pb-3.5 flex items-center justify-between dark:border-dark-border">
                Order Summary <span>📋</span>
              </h3>

              <div className="space-y-3.5 text-xs text-light-text-muted border-b border-light-border pb-4 mb-4 dark:border-dark-border">
                <div className="flex justify-between">
                  <span>
                    Subtotal ({cartItems.reduce((acc, item) => acc + item.quantity, 0)} items)
                  </span>
                  <span className="font-semibold text-light-text-main">
                    {formatPrice(cartSubtotal)}
                  </span>
                </div>

                {activeCoupon && (
                  <div className="flex justify-between text-highlight dark:text-sage-soft font-semibold items-center">
                    <span className="flex items-center gap-1 bg-sage-soft text-highlight dark:bg-dark-bg dark:text-sage-soft px-2.5 py-0.5 rounded-full text-[11px]">
                      {activeCoupon}{" "}
                      <button
                        onClick={handleRemoveCoupon}
                        aria-label="Remove coupon"
                        className="min-w-11 min-h-11 -mr-2 inline-flex items-center justify-center hover:scale-110 cursor-pointer"
                      >
                        ×
                      </button>
                    </span>
                    <span>-{formatPrice(discountAmount)}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="font-semibold text-light-text-main">
                    {finalShipping === 0 ? "Free Shipping" : formatPrice(finalShipping)}
                  </span>
                </div>
              </div>

              {/* Total */}
              <div className="flex justify-between items-baseline mb-4">
                <span className="font-semibold text-xs text-light-text-main">Total</span>
                <span className="font-serif font-normal text-xl text-light-text-main">
                  {formatPrice(finalTotal)}
                </span>
              </div>

              {/* Saved message */}
              {discountAmount > 0 && (
                <div className="bg-sage-soft text-highlight dark:bg-dark-bg dark:text-sage-soft text-xs font-bold px-3 py-2 rounded-xl border border-highlight/20 text-center select-none">
                  ✦ You saved {formatPrice(discountAmount)} on this order!
                </div>
              )}

              {/* Apply coupon code trigger */}
              <div className="border-t border-light-border pt-4 dark:border-dark-border">
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Apply Coupon"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-1 min-h-11 rounded-xl border border-light-border dark:border-dark-border bg-bg-warm dark:bg-dark-bg px-3.5 py-2 text-xs text-light-text-main focus:border-primary focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="min-h-11 border border-light-border dark:border-dark-border hover:bg-bg-soft dark:hover:bg-dark-bg bg-bg-warm dark:bg-dark-surface text-light-text-main font-bold text-xs uppercase tracking-wider px-4 rounded-xl transition-all cursor-pointer"
                  >
                    Apply
                  </button>
                </form>
                {couponError && (
                  <p className="text-xs text-primary mt-1.5 font-semibold">{couponError}</p>
                )}
              </div>

              {/* Checkout CTA */}
              <div className="pt-2">
                <Link to="/checkout" className="block w-full">
                  <button className="w-full min-h-12 bg-primary hover:bg-primary-hover text-[#fbf6ee] py-3.5 text-xs font-bold uppercase tracking-wider rounded-full shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1.5">
                    <span>🔒</span> Proceed to Checkout
                  </button>
                </Link>
              </div>

              {/* Estimated Delivery */}
              <div className="border-t border-light-border pt-4 dark:border-dark-border text-xs font-bold text-light-text-muted space-y-1">
                <div className="flex items-center gap-1">
                  <span>📅</span> Estimated Delivery
                </div>
                <div className="text-light-text-main text-sm font-serif font-normal">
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
