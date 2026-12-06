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
import { YarnBallIcon } from "./YarnBallIcon";

export const Sidebar = ({ className }) => {
  const location = useLocation();
  const { settings } = useSettings();
  const storeName = settings?.storeName || "MiniHooked";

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
        "w-64 bg-walnut text-ivory flex flex-col h-full max-h-dvh shrink-0 border-r border-oat/15 dark:bg-dark-surface dark:border-dark-border",
        className,
      )}
    >
      {/* Brand Header */}
      <div className="p-6 border-b border-dashed border-oat/25 dark:border-dark-border">
        <Link to="/" className="min-h-11 flex items-center gap-3 text-left">
          <YarnBallIcon size={32} />
          <div>
            <span className="text-2xl font-serif font-bold tracking-tight text-ivory leading-none block">
              {storeName}
            </span>
            <span className="text-[10px] uppercase tracking-[0.2em] font-sans font-bold mt-1 text-oat block">
              Admin Panel
            </span>
          </div>
        </Link>
      </div>

      {/* Nav List */}
      <nav className="flex-1 px-4 py-6 overflow-y-auto overscroll-contain space-y-1.5 text-left custom-scrollbar pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        {menuLinks.map((link) => {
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
                "min-h-11 flex items-center gap-3.5 px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider text-oat hover:text-ivory hover:bg-ivory/10 transition-colors",
                isActive && "bg-cherry text-ivory shadow-xs",
              )}
            >
              <span className={cn("shrink-0 text-oat", isActive && "text-ivory")}>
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
