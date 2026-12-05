import React, { createContext, useState, useEffect, useContext } from "react";
import { CartService, SettingsService } from "../services";
import { useAuth } from "./AuthContext";
import { useNotification } from "./NotificationContext";

const CartContext = createContext();

const normalizeCartItem = (item) => {
  if (!item) return null;
  const variantLabel =
    item.color || item.size ? ` (${[item.color, item.size].filter(Boolean).join(" / ")})` : "";
  return {
    id: item.id,
    quantity: item.quantity,
    variantId: item.variantId,
    product: {
      id: item.variantId,
      productId: item.productId || item.id,
      variantId: item.variantId,
      name: `${item.name}${variantLabel}`,
      price: item.currentPrice,
      color: item.color,
      size: item.size,
      stock: item.stock,
      images: item.image ? [item.image] : [],
    },
  };
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const { showError } = useNotification();
  const [cartItems, setCartItems] = useState([]);
  const [cartDetails, setCartDetails] = useState({
    subtotal: 0,
    shippingCharge: 0,
    tax: 0,
    total: 0,
  });
  const [storeSettings, setStoreSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  // Sync / Load cart on mount and load store settings
  useEffect(() => {
    const fetchCart = async () => {
      try {
        setLoading(true);
        const [data, settingsData] = await Promise.all([
          CartService.getCart(),
          SettingsService.getSettings(),
        ]);
        if (settingsData) setStoreSettings(settingsData);
        if (data.items) {
          setCartItems(data.items.map(normalizeCartItem));
          setCartDetails({
            subtotal: data.subtotal,
            shippingCharge: data.shippingCharge,
            tax: data.tax,
            total: data.total,
          });
        } else {
          setCartItems(data || []);
        }
      } catch (err) {
        console.error("Failed to load cart:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCart();
  }, [isAuthenticated]);

  const addToCart = async (product, quantity = 1, selectedVariant = null) => {
    const variant = selectedVariant || product?.variants?.[0];
    const variantId = variant?.id || product?.variantId || product?.id;
    const token = localStorage.getItem("minihooked_token");
    if (token) {
      try {
        const cart = await CartService.addCartItem(variantId, quantity);
        if (cart) {
          setCartItems(cart.items.map(normalizeCartItem));
          setCartDetails({
            subtotal: cart.subtotal,
            shippingCharge: cart.shippingCharge,
            tax: cart.tax,
            total: cart.total,
          });
        }
        return true;
      } catch (err) {
        showError(err.message || "Failed to add item to bag.");
        return false;
      }
    } else {
      // Guest local storage fallback
      const existing = cartItems.find(
        (item) => (item.variantId || item.product?.id) === variantId,
      );
      const guestProduct = {
        ...product,
        id: variantId,
        productId: product?.productId || product?.id,
        variantId,
        price: variant?.price ?? product?.price ?? 0,
        color: variant?.color || product?.colors?.[0] || "Default",
        size: variant?.size || product?.sizes?.[0] || "Standard",
        variants: variant ? [variant] : product?.variants,
      };
      let updated;
      if (existing) {
        updated = cartItems.map((item) =>
          (item.variantId || item.product?.id) === variantId
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        );
      } else {
        updated = [...cartItems, { product: guestProduct, variantId, quantity }];
      }
      setCartItems(updated);
      CartService.saveGuestCart(updated);
      return true;
    }
  };

  const removeFromCart = async (productId) => {
    const token = localStorage.getItem("minihooked_token");
    if (token) {
      try {
        const item = cartItems.find(
          (i) => i.product?.id === productId || i.variantId === productId,
        );
        const varId = item?.variantId || productId;
        const cart = await CartService.removeCartItem(varId);
        if (cart) {
          setCartItems(cart.items.map(normalizeCartItem));
          setCartDetails({
            subtotal: cart.subtotal,
            shippingCharge: cart.shippingCharge,
            tax: cart.tax,
            total: cart.total,
          });
        }
      } catch (err) {
        console.error("Failed to remove item:", err);
      }
    } else {
      const updated = cartItems.filter((item) => item.product.id !== productId);
      setCartItems(updated);
      CartService.saveGuestCart(updated);
    }
  };

  const updateQuantity = async (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    const token = localStorage.getItem("minihooked_token");
    if (token) {
      try {
        const item = cartItems.find(
          (i) => i.product?.id === productId || i.variantId === productId,
        );
        const varId = item?.variantId || productId;
        const cart = await CartService.updateCartItem(varId, quantity);
        if (cart) {
          setCartItems(cart.items.map(normalizeCartItem));
          setCartDetails({
            subtotal: cart.subtotal,
            shippingCharge: cart.shippingCharge,
            tax: cart.tax,
            total: cart.total,
          });
        }
      } catch (err) {
        showError(err.message || "Failed to update quantity.");
      }
    } else {
      const updated = cartItems.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item,
      );
      setCartItems(updated);
      CartService.saveGuestCart(updated);
    }
  };

  const clearCart = async () => {
    const token = localStorage.getItem("minihooked_token");
    if (token) {
      await CartService.clearCart();
    } else {
      CartService.clearCart();
    }
    setCartItems([]);
    setCartDetails({ subtotal: 0, shippingCharge: 0, tax: 0, total: 0 });
  };

  // Pricing aggregates fallbacks for guests
  const token = localStorage.getItem("minihooked_token");
  const cartSubtotal = token
    ? cartDetails.subtotal
    : cartItems.reduce((total, item) => total + (item.product?.price || 0) * item.quantity, 0);
  const freeThreshold = storeSettings?.freeShippingAbove ?? 50.0;
  const flatShipping = storeSettings?.shippingCharge ?? 5.99;
  const taxPercentage = storeSettings?.taxRate ?? 0.08;

  const shipping = token
    ? cartDetails.shippingCharge
    : cartSubtotal >= freeThreshold || cartSubtotal === 0
      ? 0.0
      : flatShipping;
  const tax = token ? cartDetails.tax : parseFloat((cartSubtotal * taxPercentage).toFixed(2));
  const cartTotal = token
    ? cartDetails.total
    : parseFloat((cartSubtotal + shipping + tax).toFixed(2));
  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartSubtotal,
        shipping,
        tax,
        cartTotal,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        loading,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};
export default CartContext;
