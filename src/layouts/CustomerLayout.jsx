import React from "react";
import { Outlet } from "react-router-dom";
import { Navbar, Footer, ToastContainer } from "../components";

export const CustomerLayout = () => {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Sticky Global Navigation */}
      <Navbar />

      {/* Main Content Area */}
      <main className="flex-1 w-full flex flex-col justify-start">
        <Outlet />
      </main>

      {/* Footer */}
      <Footer />

      {/* Global Alerts Container */}
      <ToastContainer />
    </div>
  );
};
export default CustomerLayout;
