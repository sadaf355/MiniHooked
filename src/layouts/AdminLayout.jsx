import React, { useState, useEffect } from "react";
import { Outlet, Navigate, Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth, useSettings } from "../hooks";
import { Sidebar, ToastContainer } from "../components";
import { FiMenu, FiLogOut, FiBell, FiCalendar, FiSearch } from "react-icons/fi";
import { cn } from "../utils/cn";

export const AdminLayout = () => {
  const { user, isAdmin, logout } = useAuth();
  const { settings } = useSettings();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (isSidebarOpen) {
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
    } else {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    }
    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [isSidebarOpen]);

  // Route protection
  if (!user || !isAdmin) {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  // Get dynamic contextual subtitle based on routing location
  const getHeaderSub = (path) => {
    if (path.includes("/admin/dashboard")) return "Here's what's happening with your store today.";
    if (path.includes("/admin/categories/add")) return "Add a new category to your store.";
    if (path.includes("/admin/categories/") && !path.endsWith("/categories"))
      return "Manage products under this category.";
    if (path.includes("/admin/categories")) return "Manage and update your store categories.";
    if (path.includes("/admin/products/add")) return "Add a new product to your store.";
    if (path.includes("/admin/products/edit")) return "Edit product properties and inventory.";
    if (path.includes("/admin/products"))
      return "Manage, sort and check all products in your store.";
    if (path.includes("/admin/orders")) return "Manage and process customer orders.";
    if (path.includes("/admin/custom-orders"))
      return "Review and moderate custom order request quotes.";
    if (path.includes("/admin/reviews")) return "Review and moderate customer reviews and ratings.";
    if (path.includes("/admin/order-issues") || path.includes("/admin/returns"))
      return "Review and respond to customer order issue reports.";
    if (path.includes("/admin/analytics")) return "Analyze store visits, sales and revenue charts.";
    if (path.includes("/admin/settings")) return "Update configuration settings and site values.";
    return `${settings?.storeName || "Store"} Administration Panel`;
  };

  return (
    <div className="flex h-dvh overflow-hidden bg-bg-warm transition-colors dark:bg-dark-bg">
      {/* Admin Sidebar */}
      <Sidebar
        className={cn(
          "fixed inset-y-0 left-0 z-40 lg:relative lg:flex transition-transform duration-300",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      />

      {/* Mobile Sidebar overlay */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-35 bg-black/40 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Main Admin Panel area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
        {/* Top Header */}
        <header className="min-h-20 py-3 border-b border-light-border bg-bg-warm flex items-center justify-between gap-3 px-4 sm:px-6 md:px-8 shrink-0 dark:bg-dark-surface dark:border-dark-border">
          <div className="flex items-center gap-3 min-w-0">
            {/* Hamburger for mobile */}
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="lg:hidden min-w-11 min-h-11 inline-flex items-center justify-center rounded-full text-light-text-muted hover:bg-bg-soft/40 hover:text-light-text-main cursor-pointer shrink-0"
              aria-label="Toggle sidebar"
            >
              <FiMenu size={20} />
            </button>

            <div className="text-left min-w-0">
              <h2 className="text-base font-serif font-semibold text-light-text-main flex items-center gap-1.5 leading-snug truncate">
                Welcome back, Admin! 👋
              </h2>
              <span className="text-[11px] text-light-text-muted font-medium mt-0.5 block truncate">
                {getHeaderSub(location.pathname)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Search Bar */}
            <div className="relative w-44 md:w-56 hidden lg:block">
              <FiSearch
                className="absolute left-3 top-1/2 -translate-y-1/2 text-light-text-muted/70"
                size={14}
              />
              <input
                type="text"
                placeholder="Search anything..."
                className="w-full min-h-11 bg-bg-soft/60 dark:bg-dark-bg border border-light-border dark:border-dark-border rounded-full py-2 pl-8 pr-4 text-base md:text-xs text-light-text-main focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            {/* Store Overview pill */}
            <div className="hidden md:flex items-center gap-2 border border-light-border dark:border-dark-border rounded-full px-3.5 min-h-11 bg-bg-soft/40 dark:bg-dark-bg text-xs font-semibold text-light-text-muted select-none">
              <FiCalendar className="text-primary" />
              <span>Store overview</span>
            </div>

            {/* Notification bell */}
            <button
              aria-label="Notifications"
              className="hidden sm:inline-flex min-w-11 min-h-11 items-center justify-center rounded-full text-light-text-muted hover:text-primary transition-colors cursor-pointer bg-bg-soft/40 dark:bg-dark-bg border border-light-border/60 dark:border-dark-border"
            >
              <FiBell size={16} />
            </button>

            {/* Admin profile */}
            <div className="flex items-center gap-2.5 pl-2 border-l border-light-border dark:border-dark-border">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-9 h-9 rounded-full border shadow-sm object-cover bg-bg-soft"
                />
              ) : (
                <span className="w-9 h-9 rounded-full bg-blush text-primary dark:bg-dark-bg grid place-items-center font-bold">
                  {(user.name || "A").slice(0, 1).toUpperCase()}
                </span>
              )}
              <div className="hidden sm:flex flex-col text-left leading-none">
                <span className="text-xs font-bold text-light-text-main">
                  {user.name || "Admin"}
                </span>
                <span className="text-[9px] uppercase tracking-wider text-light-text-muted mt-1 font-bold">
                  Super Admin
                </span>
              </div>
            </div>

            {/* Logout button */}
            <button
              onClick={handleLogout}
              className="min-w-11 min-h-11 inline-flex items-center justify-center rounded-full text-primary hover:bg-blush/50 dark:hover:bg-dark-bg transition-colors cursor-pointer"
              title="Log out"
              aria-label="Log out"
            >
              <FiLogOut size={16} />
            </button>
          </div>
        </header>

        {/* Scrollable Content Pane */}
        <main className="flex-1 overflow-y-auto bg-bg-warm/30 dark:bg-dark-bg/10 relative">
          <Outlet />
        </main>
      </div>

      {/* Alerts Container */}
      <ToastContainer />
    </div>
  );
};

export default AdminLayout;
