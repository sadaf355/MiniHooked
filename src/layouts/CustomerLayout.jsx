import React from "react";
import { Outlet } from "react-router-dom";
import { Navbar, Footer, ToastContainer, FloatingCartButton } from "../components";

export const CustomerLayout = () => {
  return (
    <div className="relative flex flex-col min-h-screen overflow-x-clip">
      {/* Sticky Global Navigation */}
      <Navbar />

      {/* Main Content Area */}
      <main className="flex-1 w-full flex flex-col justify-start">
        <Outlet />
      </main>

      {/* Footer */}
      <Footer />

      {/* Floating Cart Button */}
      <FloatingCartButton />

      {/* Global Alerts Container */}
      <ToastContainer />
    </div>
  );
};
export default CustomerLayout;
