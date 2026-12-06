import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiHeart,
  FiShoppingCart,
  FiUser,
  FiSun,
  FiMoon,
  FiMenu,
  FiSettings,
  FiLogOut,
  FiHome,
  FiGrid,
  FiEdit3,
} from "react-icons/fi";
import { useCart, useWishlist, useAuth, useTheme, useSettings } from "../hooks";
import { NAV_LINKS } from "../constants";
import { formatPrice } from "../utils/formatters";
import { Drawer } from "./Drawer";
import { YarnBallIcon } from "./YarnBallIcon";
import { cn } from "../utils/cn";

export const Navbar = () => {
  const { toggleTheme, isDark } = useTheme();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { user, logout, isAuthenticated, isAdmin } = useAuth();
  const { settings } = useSettings();

  const storeName = settings?.storeName || "MiniHooked";
  const freeShippingAbove = settings?.freeShippingAbove;
  const ribbonText =
    settings?.announcement?.trim() ||
    (Number(freeShippingAbove) > 0
      ? `Free shipping on orders above ${formatPrice(freeShippingAbove)} | Handmade with love ♡`
      : "");

  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <>
      <div className="sticky top-0 z-40 w-full">
        {/* Top Announcement Ribbon (only when set in Admin Settings) */}
        {ribbonText && (
          <div className="bg-walnut text-oat text-[13.5px] py-[7px] px-4 text-center font-medium tracking-wide select-none">
            {ribbonText}
          </div>
        )}

        {/* Header */}
        <header
          className={cn(
            "w-full h-[68px] glass-effect border-b-[3px] border-dashed border-cherry/33 dark:border-[#f27a8b]/35 transition-shadow duration-200",
            isScrolled && "shadow-xs",
          )}
        >
          <div className="site-container h-full flex items-center justify-between gap-2 sm:gap-4">
            {/* Brand Logo */}
            <Link
              to="/"
              className="min-h-11 inline-flex items-center gap-1.5 sm:gap-2.5 text-[17px] min-[360px]:text-[21px] sm:text-[26px] font-serif font-bold tracking-tight text-light-text-main hover:text-cherry dark:hover:text-[#f27a8b] transition-colors select-none shrink-0 whitespace-nowrap"
            >
              <YarnBallIcon size={26} className="min-[360px]:w-7 min-[360px]:h-7 sm:w-[34px] sm:h-[34px]" />
              <span>{storeName}</span>
            </Link>

            {/* Desktop Center Nav Links */}
            <nav aria-label="Primary" className="hidden lg:flex items-center gap-4 xl:gap-6 min-w-0">
              {NAV_LINKS.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={cn(
                      "min-h-11 min-w-11 inline-flex items-center justify-center px-1.5 whitespace-nowrap text-[15px] xl:text-[16px] font-semibold text-light-text-main hover:text-cherry dark:hover:text-[#f27a8b] transition-colors relative",
                      isActive && "text-cherry dark:text-[#f27a8b] font-bold",
                    )}
                  >
                    {link.label}
                    {isActive && (
                      <motion.div
                        layoutId="activeNavIndicator"
                        className="absolute bottom-1 left-0 right-0 h-[2.5px] rounded-full bg-cherry dark:bg-[#f27a8b]"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Right Action Panel */}
            <div className="flex items-center gap-0.5 min-[360px]:gap-1 sm:gap-2 shrink-0">
              {/* Theme Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                className="min-w-11 min-h-11 inline-flex items-center justify-center rounded-full text-light-text-main hover:text-cherry dark:hover:text-[#f27a8b] hover:bg-cream dark:hover:bg-dark-surface transition-colors cursor-pointer"
                aria-label="Toggle theme"
              >
                {isDark ? <FiSun size={18} /> : <FiMoon size={18} />}
              </button>

              {/* Wishlist */}
              <Link
                to="/wishlist"
                className="min-w-11 min-h-11 hidden md:inline-flex items-center justify-center rounded-full text-light-text-main hover:text-cherry dark:hover:text-[#f27a8b] hover:bg-cream dark:hover:bg-dark-surface transition-colors relative"
                aria-label="Wishlist"
              >
                <FiHeart size={18} />
                {wishlistCount > 0 && (
                  <span className="absolute top-1 right-1 bg-cherry text-ivory text-[10px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              {/* Account */}
              {isAuthenticated ? (
                <div className="relative group hidden md:block">
                  <Link
                    to={isAdmin ? "/admin/dashboard" : "/customer/dashboard"}
                    className="min-w-11 min-h-11 inline-flex items-center justify-center rounded-full text-light-text-main hover:text-cherry transition-colors"
                    aria-label="Account dashboard"
                  >
                    {user?.avatar ? (
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-8 h-8 rounded-full border-2 border-cherry/30 object-cover"
                      />
                    ) : (
                      <span className="w-9 h-9 rounded-full border-2 border-walnut/20 dark:border-dark-border bg-blush-soft dark:bg-dark-surface text-cherry-deep dark:text-[#f5ebdd] grid place-items-center text-xs font-bold">
                        {(user?.name || "U").slice(0, 1).toUpperCase()}
                      </span>
                    )}
                  </Link>
                  <div className="absolute right-0 top-full pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 w-52">
                    <div className="bg-cream dark:bg-dark-surface border-2 border-dashed border-cherry/33 dark:border-dark-border rounded-2xl shadow-lg p-2">
                      <p className="text-xs text-light-text-muted px-3 py-2 border-b border-light-border dark:border-dark-border font-medium">
                        Signed in as <br />
                        <strong className="text-light-text-main truncate block">{user.name}</strong>
                      </p>
                      <Link
                        to={isAdmin ? "/admin/dashboard" : "/customer/dashboard"}
                        className="flex items-center gap-2 text-sm font-semibold px-3 min-h-11 rounded-xl hover:bg-blush-soft dark:hover:bg-dark-surface-hover text-light-text-main transition-colors"
                      >
                        <FiSettings size={15} />
                        Dashboard
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex items-center gap-2 text-sm font-semibold px-3 min-h-11 rounded-xl hover:bg-blush-soft dark:hover:bg-dark-bg text-cherry dark:text-[#f27a8b] w-full text-left transition-colors cursor-pointer"
                      >
                        <FiLogOut size={15} />
                        Logout
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="hidden md:inline-flex min-w-11 min-h-11 items-center justify-center rounded-full text-light-text-main hover:text-cherry dark:hover:text-[#f27a8b] hover:bg-cream dark:hover:bg-dark-surface transition-colors"
                  aria-label="Sign in"
                >
                  <FiUser size={18} />
                </Link>
              )}

              {/* Cart Pill with Cherry Badge */}
              <Link
                to="/cart"
                className="min-h-11 inline-flex items-center gap-1 min-[360px]:gap-1.5 sm:gap-2 rounded-full bg-walnut hover:bg-cherry-deep text-ivory pl-2 pr-1.5 min-[360px]:pl-3 min-[360px]:pr-2 sm:pl-3.5 py-1.5 text-xs min-[360px]:text-sm font-bold transition-colors whitespace-nowrap"
                aria-label={`Cart (${cartCount})`}
              >
                <FiShoppingCart size={15} className="sm:w-4 sm:h-4 shrink-0" />
                <span>Cart</span>
                <span className="min-w-5 h-5 sm:min-w-6 sm:h-6 px-1.5 rounded-full bg-cherry text-ivory text-[11px] sm:text-xs font-bold inline-flex items-center justify-center">
                  {cartCount}
                </span>
              </Link>

              {/* Mobile Hamburger */}
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden min-w-11 min-h-11 inline-flex items-center justify-center rounded-full text-light-text-main hover:text-cherry hover:bg-cream dark:hover:bg-dark-surface transition-colors cursor-pointer"
                aria-label="Open mobile menu"
              >
                <FiMenu size={20} />
              </button>
            </div>
          </div>
        </header>
      </div>

      {/* Mobile Drawer */}
      <Drawer
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        title={storeName}
        placement="left"
      >
        <div className="flex flex-col h-full gap-6 pt-3 text-left">
          {isAuthenticated ? (
            <div className="flex items-center gap-3 pb-4 border-b-2 border-dashed border-cherry/25 dark:border-dark-border">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-12 h-12 rounded-full border-2 border-cherry/30 object-cover"
                />
              ) : (
                <span className="w-12 h-12 rounded-full bg-blush text-walnut grid place-items-center text-base font-bold shrink-0">
                  {(user?.name || "U").slice(0, 1).toUpperCase()}
                </span>
              )}
              <div className="min-w-0">
                <h4 className="font-serif font-bold text-light-text-main truncate">{user.name}</h4>
                <p className="text-xs text-light-text-muted truncate">{user.email}</p>
              </div>
            </div>
          ) : (
            <div className="pb-4 border-b-2 border-dashed border-cherry/25 dark:border-dark-border">
              <Link
                to="/login"
                className="min-h-12 w-full rounded-full bg-cherry hover:bg-cherry-deep text-ivory font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <FiUser size={16} />
                Sign In / Register
              </Link>
            </div>
          )}

          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={cn(
                    "min-h-11 flex items-center text-lg font-serif font-bold text-light-text-main hover:text-cherry dark:hover:text-[#f27a8b] transition-colors py-2",
                    isActive && "text-cherry dark:text-[#f27a8b] pl-3 border-l-[3px] border-cherry",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {isAuthenticated && (
            <div className="mt-auto pt-6 border-t-2 border-dashed border-cherry/25 dark:border-dark-border flex flex-col gap-2">
              <Link
                to={isAdmin ? "/admin/dashboard" : "/customer/dashboard"}
                className="min-h-11 flex items-center gap-2 text-sm font-semibold text-light-text-main hover:text-cherry py-2"
              >
                <FiSettings size={16} />
                Dashboard Settings
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="min-h-11 flex items-center gap-2 text-sm font-semibold text-cherry dark:text-[#f27a8b] hover:underline py-2 text-left cursor-pointer"
              >
                <FiLogOut size={16} />
                Log Out
              </button>
            </div>
          )}
        </div>
      </Drawer>

      {/* Mobile Bottom Tab Bar (phones only, hidden in ultra-short landscape) */}
      <nav
        aria-label="Mobile quick navigation"
        className="md:hidden [@media(max-height:480px)]:hidden fixed bottom-0 left-0 right-0 z-35 bg-ivory/95 dark:bg-dark-bg/95 border-t-2 border-dashed border-cherry/30 dark:border-dark-border backdrop-blur-md px-2 pt-1.5 flex items-center justify-around safe-bottom"
      >
        <Link
          to="/"
          className={cn(
            "min-w-11 min-h-11 flex flex-col items-center justify-center px-2 py-1 gap-0.5 text-light-text-muted hover:text-cherry dark:hover:text-[#f27a8b] transition-colors",
            location.pathname === "/" && "text-cherry dark:text-[#f27a8b] font-bold",
          )}
        >
          <FiHome size={20} />
          <span className="text-[11px] font-semibold">Home</span>
        </Link>
        <Link
          to="/shop"
          className={cn(
            "min-w-11 min-h-11 flex flex-col items-center justify-center px-2 py-1 gap-0.5 text-light-text-muted hover:text-cherry dark:hover:text-[#f27a8b] transition-colors",
            location.pathname.startsWith("/shop") && "text-cherry dark:text-[#f27a8b] font-bold",
          )}
        >
          <FiGrid size={20} />
          <span className="text-[11px] font-semibold">Shop</span>
        </Link>
        <Link
          to="/custom-order"
          className={cn(
            "min-w-11 min-h-11 flex flex-col items-center justify-center px-2 py-1 gap-0.5 text-light-text-muted hover:text-cherry dark:hover:text-[#f27a8b] transition-colors",
            location.pathname === "/custom-order" && "text-cherry dark:text-[#f27a8b] font-bold",
          )}
        >
          <FiEdit3 size={20} />
          <span className="text-[11px] font-semibold">Custom</span>
        </Link>
        <Link
          to="/wishlist"
          className={cn(
            "min-w-11 min-h-11 flex flex-col items-center justify-center px-2 py-1 gap-0.5 text-light-text-muted hover:text-cherry dark:hover:text-[#f27a8b] transition-colors relative",
            location.pathname === "/wishlist" && "text-cherry dark:text-[#f27a8b] font-bold",
          )}
        >
          <FiHeart size={20} />
          {wishlistCount > 0 && (
            <span className="absolute top-1 right-1.5 bg-cherry text-ivory text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
              {wishlistCount}
            </span>
          )}
          <span className="text-[11px] font-semibold">Saved</span>
        </Link>
        <Link
          to={isAuthenticated ? (isAdmin ? "/admin/dashboard" : "/customer/dashboard") : "/login"}
          className={cn(
            "min-w-11 min-h-11 flex flex-col items-center justify-center px-2 py-1 gap-0.5 text-light-text-muted hover:text-cherry dark:hover:text-[#f27a8b] transition-colors",
            (location.pathname.startsWith("/customer") ||
              location.pathname.startsWith("/admin")) &&
              "text-cherry dark:text-[#f27a8b] font-bold",
          )}
        >
          <FiUser size={20} />
          <span className="text-[11px] font-semibold">Account</span>
        </Link>
      </nav>
    </>
  );
};
