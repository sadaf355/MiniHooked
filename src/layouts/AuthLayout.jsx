import React from "react";
import { Outlet, Link } from "react-router-dom";
import { FiChevronLeft, FiSun, FiMoon } from "react-icons/fi";
import { useTheme, useSettings } from "../hooks";
import { ToastContainer } from "../components";

export const AuthLayout = () => {
  const { theme, toggleTheme, isDark } = useTheme();
  const { settings } = useSettings();
  const storeName = settings?.storeName || "Store";

  return (
    <div className="min-h-screen bg-bg-warm flex flex-col transition-colors dark:bg-dark-bg">
      {/* Mini Auth Navbar */}
      <header className="min-h-16 flex items-center justify-between px-6 md:px-12 w-full max-w-7xl mx-auto">
        <Link
          to="/"
          className="min-h-11 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-light-text-muted hover:text-primary transition-colors"
        >
          <FiChevronLeft size={16} />
          Back to Home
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
