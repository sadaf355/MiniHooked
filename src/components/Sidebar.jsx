import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FiGrid,
  FiBox,
  FiFolder,
  FiShoppingBag,
  FiEdit3,
  FiUsers,
  FiStar,
  FiAlertCircle,
  FiTrendingUp,
  FiSettings,
} from "react-icons/fi";
import { cn } from "../utils/cn";
import { useSettings } from "../hooks";

export const Sidebar = ({ className }) => {
  const location = useLocation();
  const { settings } = useSettings();
  const storeName = settings?.storeName || "Admin";

  const menuIcons = {
    "/admin/dashboard": <FiGrid size={18} />,
    "/admin/categories": <FiFolder size={18} />,
    "/admin/products": <FiBox size={18} />,
    "/admin/orders": <FiShoppingBag size={18} />,
    "/admin/custom-orders": <FiEdit3 size={18} />,
    "/admin/customers": <FiUsers size={18} />,
    "/admin/reviews": <FiStar size={18} />,
    "/admin/order-issues": <FiAlertCircle size={18} />,
    "/admin/analytics": <FiTrendingUp size={18} />,
    "/admin/settings": <FiSettings size={18} />,
  };

  const menuLinks = [
    { label: "Dashboard", path: "/admin/dashboard" },
    { label: "Categories", path: "/admin/categories" },
    { label: "Products", path: "/admin/products" },
    { label: "Orders", path: "/admin/orders" },
    { label: "Custom Order Requests", path: "/admin/custom-orders" },
    { label: "Customers", path: "/admin/customers" },
    { label: "Reviews", path: "/admin/reviews" },
    { label: "Order issues", path: "/admin/order-issues" },
    { label: "Analytics", path: "/admin/analytics" },
    { label: "Settings", path: "/admin/settings" },
  ];

  return (
    <aside
      className={cn(
        "w-64 bg-primary text-white flex flex-col h-full shrink-0 border-r border-primary/20 dark:bg-dark-surface dark:border-dark-border",
        className,
      )}
    >
      {/* Brand Header */}
      <div className="p-6 border-b border-white/10 dark:border-dark-border">
        <Link to="/" className="min-h-11 flex flex-col justify-center text-left">
          <span className="text-2xl font-serif font-semibold tracking-wide text-[#fbf6ee] leading-none">
            {storeName}
          </span>
          <span className="text-[10px] uppercase tracking-[0.2em] font-sans font-bold mt-1.5 text-[#f3ebdd] block">
            Admin Panel
          </span>
        </Link>
      </div>

      {/* Nav List */}
      <nav className="flex-1 px-4 py-6 overflow-y-auto space-y-1.5 text-left custom-scrollbar">
        {menuLinks.map((link) => {
          // Check if current path matches active route
          const isActive =
            location.pathname === link.path ||
            (link.path === "/admin/categories" &&
              location.pathname.startsWith("/admin/categories/")) ||
            (link.path === "/admin/products" && location.pathname.startsWith("/admin/products/"));

          return (
            <Link
              key={link.path}
              to={link.path}
              className={cn(
                "min-h-11 flex items-center gap-3.5 px-4 py-2.5 rounded-2xl text-xs font-semibold uppercase tracking-wider text-[#f3ebdd] hover:text-[#fbf6ee] hover:bg-[#fbf6ee]/10 transition-all",
                isActive && "bg-[#fbf6ee]/20 text-[#fbf6ee] font-bold shadow-xs",
              )}
            >
              <span className={cn("shrink-0 text-[#f3ebdd]", isActive && "text-white")}>
                {menuIcons[link.path] || <FiGrid size={18} />}
              </span>
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
