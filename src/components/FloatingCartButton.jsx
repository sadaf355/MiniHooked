import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FiShoppingCart } from "react-icons/fi";
import { useCart } from "../hooks";
import { formatPrice } from "../utils/formatters";
import { cn } from "../utils/cn";

export const FloatingCartButton = () => {
  const { cartCount, cartSubtotal } = useCart();
  const location = useLocation();
  const [scrolledPast, setScrolledPast] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolledPast(window.scrollY > 300);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const hiddenRoute =
    location.pathname.startsWith("/cart") ||
    location.pathname.startsWith("/checkout") ||
    location.pathname.startsWith("/payment");

  if (cartCount <= 0 || hiddenRoute) return null;

  return (
    <div
      className={cn(
        "fixed right-4 sm:right-5 z-45 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-5 [@media(max-height:480px)]:bottom-4 transition-all duration-300",
        scrolledPast
          ? "translate-y-0 opacity-100"
          : "translate-y-0 opacity-100 md:translate-y-6 md:opacity-0 md:pointer-events-none",
      )}
    >
      <Link
        to="/cart"
        aria-label={`View Cart: ${cartCount} items, subtotal ${formatPrice(cartSubtotal)}`}
        className="inline-flex items-center gap-2.5 min-h-12 px-5 py-3 rounded-full bg-cherry hover:bg-cherry-deep text-ivory font-bold text-sm shadow-[0_12px_30px_rgba(142,26,46,0.4)] transition-all active:scale-95"
      >
        <FiShoppingCart size={17} />
        <span>Cart</span>
        <span className="px-2.5 py-0.5 rounded-full bg-ivory/15 text-ivory text-xs font-bold">
          {cartCount} · {formatPrice(cartSubtotal)}
        </span>
      </Link>
    </div>
  );
};

export default FloatingCartButton;
