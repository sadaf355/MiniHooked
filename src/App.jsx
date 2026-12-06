import React from "react";
import { BrowserRouter } from "react-router-dom";
import { MotionConfig } from "framer-motion";

// Context Providers
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider } from "./contexts/AuthContext";
import { ProductsProvider } from "./contexts/ProductsContext";
import { CartProvider } from "./contexts/CartContext";
import { WishlistProvider } from "./contexts/WishlistContext";
import { NotificationProvider } from "./contexts/NotificationContext";
import { OrdersProvider } from "./contexts/OrdersContext";
import { CustomerProvider } from "./contexts/CustomerContext";
import { AdminProvider } from "./contexts/AdminContext";
import { SettingsProvider } from "./contexts/SettingsContext";

import { ServerWakeNotice } from "./components/ServerWakeNotice";

// Routes Import
import { AppRoutes } from "./routes/AppRoutes";

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <SettingsProvider>
          <ThemeProvider>
            <NotificationProvider>
              <AuthProvider>
                <ProductsProvider>
                  <OrdersProvider>
                    <CustomerProvider>
                      <AdminProvider>
                        <CartProvider>
                          <WishlistProvider>
                            <AppRoutes />
                            <ServerWakeNotice />
                          </WishlistProvider>
                        </CartProvider>
                      </AdminProvider>
                    </CustomerProvider>
                  </OrdersProvider>
                </ProductsProvider>
              </AuthProvider>
            </NotificationProvider>
          </ThemeProvider>
        </SettingsProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
