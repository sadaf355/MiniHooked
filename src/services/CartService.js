import { API_BASE } from "../config/api";
const BASE_URL = `${API_BASE}/cart`;
const CART_KEY = "minihooked_cart";

const getHeaders = () => {
  const token = localStorage.getItem("minihooked_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const CartService = {
  getCart: async () => {
    const token = localStorage.getItem("minihooked_token");
    if (!token) {
      // Local storage fallback for guest checkout
      const data = localStorage.getItem(CART_KEY);
      return data
        ? JSON.parse(data)
        : { items: [], subtotal: 0, shippingCharge: 0, tax: 0, total: 0 };
    }

    try {
      const response = await fetch(BASE_URL, { headers: getHeaders() });
      const res = await response.json();
      if (res.success) {
        return res.data.cart;
      }
      return { items: [], subtotal: 0, shippingCharge: 0, tax: 0, total: 0 };
    } catch (err) {
      console.error("Failed to load backend cart, falling back to cache:", err);
      const data = localStorage.getItem(CART_KEY);
      return data
        ? JSON.parse(data)
        : { items: [], subtotal: 0, shippingCharge: 0, tax: 0, total: 0 };
    }
  },

  addCartItem: async (variantId, quantity = 1) => {
    const token = localStorage.getItem("minihooked_token");
    if (!token) {
      // Local storage guest logic handled inside context
      return null;
    }

    try {
      const response = await fetch(`${BASE_URL}/items`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ variantId, quantity }),
      });
      const res = await response.json();
      if (res.success) return res.data.cart;
      throw new Error(res.message);
    } catch (err) {
      console.error("Add cart item backend failure:", err);
      throw err;
    }
  },

  updateCartItem: async (variantId, quantity) => {
    const token = localStorage.getItem("minihooked_token");
    if (!token) return null;

    try {
      const response = await fetch(`${BASE_URL}/items`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({ variantId, quantity }),
      });
      const res = await response.json();
      if (res.success) return res.data.cart;
      throw new Error(res.message);
    } catch (err) {
      console.error("Update cart item backend failure:", err);
      throw err;
    }
  },

  removeCartItem: async (variantId) => {
    const token = localStorage.getItem("minihooked_token");
    if (!token) return null;

    try {
      const response = await fetch(`${BASE_URL}/items/${variantId}`, {
        method: "DELETE",
        headers: getHeaders(),
      });
      const res = await response.json();
      if (res.success) return res.data.cart;
      throw new Error(res.message);
    } catch (err) {
      console.error("Delete cart item backend failure:", err);
      throw err;
    }
  },

  clearCart: async () => {
    const token = localStorage.getItem("minihooked_token");
    if (!token) {
      localStorage.removeItem(CART_KEY);
      return { items: [], subtotal: 0, shippingCharge: 0, tax: 0, total: 0 };
    }

    try {
      const response = await fetch(BASE_URL, {
        method: "DELETE",
        headers: getHeaders(),
      });
      const res = await response.json();
      if (res.success) return res.data.cart;
      return { items: [], subtotal: 0, shippingCharge: 0, tax: 0, total: 0 };
    } catch (err) {
      console.error("Clear cart backend failure:", err);
      return { items: [], subtotal: 0, shippingCharge: 0, tax: 0, total: 0 };
    }
  },

  // Pushes any guest (localStorage) cart items into the now-authenticated
  // user's backend cart, then clears the local guest cache. Call this right
  // after a successful login/register, before reading the account cart.
  mergeGuestCart: async () => {
    const data = localStorage.getItem(CART_KEY);
    if (!data) return;

    let guestCart;
    try {
      guestCart = JSON.parse(data);
    } catch {
      localStorage.removeItem(CART_KEY);
      return;
    }

    const items = guestCart?.items || [];
    if (items.length === 0) {
      localStorage.removeItem(CART_KEY);
      return;
    }

    for (const item of items) {
      try {
        await CartService.addCartItem(item.variantId, item.quantity);
      } catch (err) {
        console.error("Failed to merge guest cart item:", item, err);
      }
    }
    localStorage.removeItem(CART_KEY);
  },

  // Save guest cache helper
  saveGuestCart: (cartItems) => {
    const subtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const shippingCharge = subtotal >= 50 || subtotal === 0 ? 0.0 : 5.0;
    const tax = subtotal * 0.08;
    const total = subtotal + shippingCharge + tax;

    const cartObj = {
      items: cartItems.map((item, idx) => ({
        id: `guest-${idx}`,
        variantId: item.variantId || item.product.variants?.[0]?.id || item.product.id,
        productId: item.product.productId || item.product.id,
        quantity: item.quantity,
        currentPrice: item.product.price,
        name: item.product.name,
        color: item.product.color || item.product.colors?.[0] || "Default",
        size: item.product.size || item.product.sizes?.[0] || "Standard",
        image: item.product.images?.[0] || "",
        subtotal: item.product.price * item.quantity,
      })),
      subtotal,
      shippingCharge,
      tax,
      total,
    };
    localStorage.setItem(CART_KEY, JSON.stringify(cartObj));
  },
};

export default CartService;
