import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiHeart,
  FiShoppingCart,
  FiUser,
  FiSun,
  FiMoon,
  FiMenu,
  FiX,
  FiSettings,
  FiLogOut,
  FiHome,
  FiGrid,
  FiEdit3,
} from "react-icons/fi";
import { useCart, useWishlist, useAuth, useTheme, useSettings } from "../hooks";
import { NAV_LINKS } from "../constants";
import { formatPrice } from "../utils/formatters";
import { Button } from "./Button";
import { Drawer } from "./Drawer";
import { cn } from "../utils/cn";

export const Navbar = () => {
  const { theme, toggleTheme, isDark } = useTheme();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { user, logout, isAuthenticated, isAdmin } = useAuth();
  const { settings } = useSettings();
  const storeName = settings?.storeName || "Store";
  const freeShippingAbove = settings?.freeShippingAbove;

  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  // Sticky Navbar transparent-to-solid transition on scroll
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <>
      <div className="fixed top-0 left-0 right-0 z-40 flex flex-col">
        {/* Top Announcement Banner */}
        <div className="bg-highlight text-[#fbf6ee] text-xs md:text-sm py-2.5 px-4 text-center tracking-wide select-none">
          {freeShippingAbove
            ? `Free shipping on orders above ${formatPrice(freeShippingAbove)} | Handmade with love ♡`
            : "Handmade with love ♡"}
        </div>

        <header
          className={cn(
            "w-full transition-all duration-300 border-b border-transparent py-4 px-6 md:px-12",
            isScrolled
              ? "glass-effect shadow-xs border-light-border dark:border-dark-border py-3"
              : "bg-bg-warm/95 dark:bg-dark-bg/95 backdrop-blur-xs py-5",
          )}
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            {/* Logo */}
            <Link
              to="/"
              className="min-h-11 inline-flex items-center text-2xl md:text-3xl font-serif font-semibold tracking-tight text-light-text-main hover:text-primary transition-colors select-none"
            >
              {storeName}
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center space-x-6">
              {NAV_LINKS.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={cn(
                      "min-h-11 inline-flex items-center px-1 text-sm font-semibold tracking-wide text-light-text-main/85 hover:text-primary transition-colors relative",
                      isActive && "text-light-text-main font-bold",
                    )}
                  >
                    {link.label}
                    {isActive && (
                      <motion.div
                        layoutId="activeNavIndicator"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Action Icons Panel */}
            <div className="flex items-center gap-1.5 md:gap-2">
              {/* Theme Toggle Button */}
              <button
                onClick={toggleTheme}
                className="min-w-11 min-h-11 inline-flex items-center justify-center rounded-full text-light-text-muted hover:bg-bg-soft/40 hover:text-light-text-main dark:hover:bg-dark-surface-hover/50 transition-all cursor-pointer"
                aria-label="Toggle theme"
              >
                {isDark ? <FiSun size={18} /> : <FiMoon size={18} />}
              </button>

              {/* Wishlist */}
              <Link
                to="/wishlist"
                className="min-w-11 min-h-11 inline-flex items-center justify-center rounded-full text-light-text-muted hover:bg-bg-soft/40 hover:text-light-text-main dark:hover:bg-dark-surface-hover/50 transition-all relative hidden md:inline-flex"
                aria-label="Wishlist"
              >
                <FiHeart size={18} />
                {wishlistCount > 0 && (
                  <span className="absolute top-1 right-1 bg-primary text-[#fbf6ee] text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center border-2 border-bg-warm dark:border-dark-bg">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              {/* Cart */}
              <Link
                to="/cart"
                className="min-w-11 min-h-11 inline-flex items-center justify-center rounded-full text-light-text-muted hover:bg-bg-soft/40 hover:text-light-text-main dark:hover:bg-dark-surface-hover/50 transition-all relative"
                aria-label="Cart"
              >
                <FiShoppingCart size={18} />
                {cartCount > 0 && (
                  <span className="absolute top-1 right-1 bg-highlight text-[#fbf6ee] text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center border-2 border-bg-warm dark:border-dark-bg">
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* User Profile / Dashboard Menu */}
              {isAuthenticated ? (
                <div className="relative group hidden md:block">
                  <Link
                    to={isAdmin ? "/admin/dashboard" : "/customer/dashboard"}
                    className="min-w-11 min-h-11 inline-flex items-center justify-center gap-2 text-sm text-light-text-muted hover:text-light-text-main font-medium"
                    aria-label="Account dashboard"
                  >
                    {user?.avatar ? (
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-8 h-8 rounded-full border object-cover"
                      />
                    ) : (
                      <span className="w-9 h-9 rounded-full border border-light-border bg-primary/10 text-primary grid place-items-center text-xs font-bold">
                        {(user?.name || "U").slice(0, 1).toUpperCase()}
                      </span>
                    )}
                  </Link>
                  {/* Simple Hover Menu */}
                  <div className="absolute right-0 top-full pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 w-48">
                    <div className="bg-bg-warm border border-light-border rounded-2xl shadow-lg p-2 dark:bg-dark-surface dark:border-dark-border">
                      <p className="text-xs text-light-text-muted px-3 py-2 border-b dark:border-dark-border font-medium">
                        Signed in as <br />
                        <strong className="text-light-text-main truncate block">{user.name}</strong>
                      </p>
                      <Link
                        to={isAdmin ? "/admin/dashboard" : "/customer/dashboard"}
                        className="flex items-center gap-2 text-xs px-3 min-h-11 rounded-xl hover:bg-bg-soft/40 text-light-text-main dark:hover:bg-dark-surface-hover/50 transition-colors"
                      >
                        <FiSettings size={14} />
                        Dashboard
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 text-xs px-3 min-h-11 rounded-xl hover:bg-blush/50 text-primary dark:hover:bg-dark-bg w-full text-left transition-colors cursor-pointer"
                      >
                        <FiLogOut size={14} />
                        Logout
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <Link to="/login" className="hidden md:inline-flex">
                  <Button variant="outline" size="sm" iconLeft={<FiUser size={14} />}>
                    Sign In
                  </Button>
                </Link>
              )}

              {/* Mobile Hamburger toggle */}
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden min-w-11 min-h-11 inline-flex items-center justify-center rounded-full text-light-text-muted hover:bg-bg-soft/40 hover:text-light-text-main dark:hover:bg-dark-surface-hover/50 transition-all cursor-pointer"
                aria-label="Open mobile menu"
              >
                <FiMenu size={20} />
              </button>
            </div>
          </div>
        </header>

        {/* Mobile Drawer (Full Menu Links) */}
        <Drawer
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
          title="Explore"
          placement="left"
        >
          <div className="flex flex-col h-full gap-6 pt-4 text-left">
            {/* User profile inside menu if logged in */}
            {isAuthenticated ? (
              <div className="flex items-center gap-3 pb-4 border-b border-light-border dark:border-dark-border">
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-12 h-12 rounded-full border object-cover"
                  />
                ) : (
                  <span className="w-12 h-12 rounded-full border border-light-border bg-primary/10 text-primary grid place-items-center text-base font-bold shrink-0">
                    {(user?.name || "U").slice(0, 1).toUpperCase()}
                  </span>
                )}
                <div>
                  <h4 className="font-semibold text-light-text-main line-clamp-1">{user.name}</h4>
                  <p className="text-xs text-light-text-muted line-clamp-1">{user.email}</p>
                </div>
              </div>
            ) : (
              <div className="pb-4 border-b border-light-border dark:border-dark-border">
                <Link to="/login">
                  <Button variant="primary" fullWidth iconLeft={<FiUser size={16} />}>
                    Sign In / Register
                  </Button>
                </Link>
              </div>
            )}

            {/* Links List */}
            <nav className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={cn(
                      "min-h-11 flex items-center text-lg font-serif font-semibold text-light-text-muted hover:text-primary transition-colors py-2",
                      isActive && "text-primary pl-2 border-l-2 border-primary",
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Settings & Logout links at bottom of drawer */}
            {isAuthenticated && (
              <div className="mt-auto pt-6 border-t border-light-border dark:border-dark-border flex flex-col gap-2">
                <Link
                  to={isAdmin ? "/admin/dashboard" : "/customer/dashboard"}
                  className="min-h-11 flex items-center gap-2 text-sm text-light-text-main hover:text-primary py-2"
                >
                  <FiSettings size={16} />
                  Dashboard Settings
                </Link>
                <button
                  onClick={handleLogout}
                  className="min-h-11 flex items-center gap-2 text-sm text-primary hover:underline py-2 text-left cursor-pointer"
                >
                  <FiLogOut size={16} />
                  Log Out
                </button>
              </div>
            )}
          </div>
        </Drawer>

        {/* Mobile Bottom Navigation Bar (Persistent/Floating at bottom on small screens) */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-35 bg-bg-warm/95 border-t border-light-border backdrop-blur-md px-3 py-1.5 flex items-center justify-around shadow-[0_-4px_16px_rgba(0,0,0,0.02)] dark:bg-dark-bg/95 dark:border-dark-border safe-bottom">
          <Link
            to="/"
            className={cn(
              "min-w-11 min-h-11 flex flex-col items-center justify-center px-2 py-1 gap-0.5 text-light-text-main/80 hover:text-primary transition-colors",
              location.pathname === "/" && "text-primary font-bold",
            )}
          >
            <FiHome size={20} />
            <span className="text-[11px] font-semibold">Home</span>
          </Link>
          <Link
            to="/shop"
            className={cn(
              "min-w-11 min-h-11 flex flex-col items-center justify-center px-2 py-1 gap-0.5 text-light-text-main/80 hover:text-primary transition-colors",
              location.pathname.startsWith("/shop") && "text-primary font-bold",
            )}
          >
            <FiGrid size={20} />
            <span className="text-[11px] font-semibold">Shop</span>
          </Link>
          <Link
            to="/custom-order"
            className={cn(
              "min-w-11 min-h-11 flex flex-col items-center justify-center px-2 py-1 gap-0.5 text-light-text-main/80 hover:text-primary transition-colors",
              location.pathname === "/custom-order" && "text-primary font-bold",
            )}
          >
            <FiEdit3 size={20} />
            <span className="text-[11px] font-semibold">Custom</span>
          </Link>
          <Link
            to="/wishlist"
            className={cn(
              "min-w-11 min-h-11 flex flex-col items-center justify-center px-2 py-1 gap-0.5 text-light-text-main/80 hover:text-primary transition-colors relative",
              location.pathname === "/wishlist" && "text-primary font-bold",
            )}
          >
            <FiHeart size={20} />
            {wishlistCount > 0 && (
              <span className="absolute top-1 right-1.5 bg-primary text-[#fbf6ee] text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-bg-warm dark:border-dark-bg">
                {wishlistCount}
              </span>
            )}
            <span className="text-[11px] font-semibold">Saved</span>
          </Link>
          <Link
            to={isAuthenticated ? (isAdmin ? "/admin/dashboard" : "/customer/dashboard") : "/login"}
            className={cn(
              "min-w-11 min-h-11 flex flex-col items-center justify-center px-2 py-1 gap-0.5 text-light-text-main/80 hover:text-primary transition-colors",
              (location.pathname.startsWith("/customer") ||
                location.pathname.startsWith("/admin")) &&
                "text-primary font-bold",
            )}
          >
            <FiUser size={20} />
            <span className="text-[11px] font-semibold">Account</span>
          </Link>
        </nav>
      </div>
      {/* Spacer to push content down below sticky header */}
      <div className="h-24 lg:h-28" />
    </>
  );
};
