import React from "react";
import { Outlet, Link } from "react-router-dom";
import { FiChevronLeft, FiSun, FiMoon } from "react-icons/fi";
import { useTheme, useSettings } from "../hooks";
import { ToastContainer, YarnBallIcon } from "../components";

export const AuthLayout = () => {
  const { toggleTheme, isDark } = useTheme();
  const { settings } = useSettings();
  const storeName = settings?.storeName || "MiniHooked";

  return (
    <div className="min-h-screen bg-bg-warm flex flex-col transition-colors dark:bg-dark-bg">
      {/* Mini Auth Navbar */}
      <header className="min-h-[68px] flex items-center justify-between site-container border-b-2 border-dashed border-cherry/30 dark:border-dark-border">
        <Link
          to="/"
          className="min-h-11 inline-flex items-center gap-2 text-sm font-bold text-light-text-main hover:text-cherry dark:hover:text-[#f27a8b] transition-colors"
        >
          <FiChevronLeft size={16} />
          <YarnBallIcon size={28} />
          <span>{storeName}</span>
        </Link>
        <button
          onClick={toggleTheme}
          className="min-w-11 min-h-11 inline-flex items-center justify-center rounded-full text-light-text-muted hover:bg-bg-soft/40 hover:text-light-text-main dark:hover:bg-dark-surface-hover/50 transition-colors cursor-pointer"
          aria-label="Toggle theme"
        >
          {isDark ? <FiSun size={18} /> : <FiMoon size={18} />}
        </button>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex items-center justify-center py-10">
        <Outlet />
      </main>

      {/* Footer copyright */}
      <footer className="py-6 text-center text-xs text-light-text-muted font-medium">
        &copy; {new Date().getFullYear()} {storeName}. All rights reserved.
      </footer>

      {/* Global Alerts Container */}
      <ToastContainer />
    </div>
  );
};
export default AuthLayout;
