import React from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { useAuth } from "../hooks";
import { LoadingSpinner } from "../components";
import PaymentPage from "../pages/PaymentPage";

// Layout Imports
import { CustomerLayout } from "../layouts/CustomerLayout";
import { AdminLayout } from "../layouts/AdminLayout";
import { AuthLayout } from "../layouts/AuthLayout";

// Page Imports
import {
  HomePage,
  ShopPage,
  CategoriesPage,
  CategoryPage,
  ProductPage,
  WishlistPage,
  CartPage,
  LoginPage,
  RegisterPage,
  ForgotPasswordPage,
  ResetPasswordPage,
  CheckoutPage,
  OrdersPage,
  OrderDetailsPage,
  CustomerDashboardPage,
  CustomerProfilePage,
  CustomerAddressesPage,
  CustomerSettingsPage,
  CustomOrderPage,
  FaqPage,
  AboutPage,
  ContactPage,
  PrivacyPage,
  TermsPage,
  ShippingPolicyPage,
  RefundPolicyPage,
  NotFoundPage,
  CustomerReviewsPage,

  // Hidden Admin Pages
  AdminDashboardPage,
  AdminProductsPage,
  AdminAddProductPage,
  AdminCategoriesPage,
  AdminAddCategoryPage,
  AdminCategoryProductsPage,
  AdminOrdersPage,
  AdminCustomOrdersPage,
  AdminCustomersPage,
  AdminReviewsPage,
  AdminReturnsPage,
  AdminAnalyticsPage,
  AdminSettingsPage,
} from "../pages";

// ROUTE GUARD: Authentication Required for Customer Panels
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-bg-warm dark:bg-dark-bg">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

// ROUTE GUARD: Admin Authorization Required
const AdminRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-bg-warm dark:bg-dark-bg">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
};

// ROUTE GUARD: Guest Only (Redirects authenticated users away from Login/Register)
const GuestRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-bg-warm dark:bg-dark-bg">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (isAuthenticated) {
    const fallback = isAdmin ? "/admin/dashboard" : "/customer/dashboard";
    const target = isAdmin ? fallback : location.state?.from || fallback;
    return <Navigate to={target} replace />;
  }

  return children;
};

export const AppRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* CUSTOMER SHOP LAYOUT ROUTES */}
        <Route path="/" element={<CustomerLayout />}>
          <Route index element={<HomePage />} />
          <Route path="shop" element={<ShopPage />} />
          <Route path="categories" element={<CategoriesPage />} />
          <Route path="category/:id" element={<CategoryPage />} />
          <Route path="product/:id" element={<ProductPage />} />
          <Route path="wishlist" element={<WishlistPage />} />
          <Route path="cart" element={<CartPage />} />

          {/* Protected Customer Checkouts & Logs */}
          <Route
            path="checkout"
            element={
              <ProtectedRoute>
                <CheckoutPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="customer/payment/:id"
            element={
              <ProtectedRoute>
                <PaymentPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="orders"
            element={
              <ProtectedRoute>
                <OrdersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="order/:id"
            element={
              <ProtectedRoute>
                <OrderDetailsPage />
              </ProtectedRoute>
            }
          />
          <Route path="reviews" element={<CustomerReviewsPage />} />

          {/* Protected Customer Dashboard Panels */}
          <Route
            path="customer/dashboard"
            element={
              <ProtectedRoute>
                <CustomerDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="customer/profile"
            element={
              <ProtectedRoute>
                <CustomerProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="customer/addresses"
            element={
              <ProtectedRoute>
                <CustomerAddressesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="customer/settings"
            element={
              <ProtectedRoute>
                <CustomerSettingsPage />
              </ProtectedRoute>
            }
          />

          {/* Form & Support Routes */}
          <Route path="custom-order" element={<CustomOrderPage />} />
          <Route path="faq" element={<FaqPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="privacy" element={<PrivacyPage />} />
          <Route path="terms" element={<TermsPage />} />
          <Route path="shipping-policy" element={<ShippingPolicyPage />} />
          <Route path="refund-policy" element={<RefundPolicyPage />} />
        </Route>

        {/* AUTH LAYOUT ROUTES */}
        <Route path="/" element={<AuthLayout />}>
          <Route
            path="login"
            element={
              <GuestRoute>
                <LoginPage />
              </GuestRoute>
            }
          />
          <Route
            path="register"
            element={
              <GuestRoute>
                <RegisterPage />
              </GuestRoute>
            }
          />
          <Route
            path="forgot-password"
            element={
              <GuestRoute>
                <ForgotPasswordPage />
              </GuestRoute>
            }
          />
          <Route path="reset-password" element={<ResetPasswordPage />} />

          {/* Admin login route redirects standard login */}
          <Route path="admin/login" element={<Navigate to="/login" replace />} />

          {/* 404 Route */}
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* ADMIN DASHBOARD LAYOUT ROUTES (Protected inside AdminLayout) */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route path="products" element={<AdminProductsPage />} />
          <Route path="products/add" element={<AdminAddProductPage />} />
          <Route path="products/edit/:id" element={<AdminAddProductPage />} />
          <Route path="categories" element={<AdminCategoriesPage />} />
          <Route path="categories/add" element={<AdminAddCategoryPage />} />
          <Route path="categories/:id" element={<AdminCategoryProductsPage />} />
          <Route path="orders" element={<AdminOrdersPage />} />
          <Route path="custom-orders" element={<AdminCustomOrdersPage />} />
          <Route path="customers" element={<AdminCustomersPage />} />
          <Route path="reviews" element={<AdminReviewsPage />} />
          <Route path="order-issues" element={<AdminReturnsPage />} />
          <Route path="returns" element={<Navigate to="/admin/order-issues" replace />} />
          <Route path="analytics" element={<AdminAnalyticsPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>
      </Routes>
    </AnimatePresence>
  );
};
export default AppRoutes;
