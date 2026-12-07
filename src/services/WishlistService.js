import { API_BASE } from "../config/api";
const BASE_URL = `${API_BASE}/wishlist`;
const WISHLIST_KEY = "minihooked_wishlist";

const getHeaders = () => {
  const token = localStorage.getItem("minihooked_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const WishlistService = {
  getWishlist: async () => {
    const token = localStorage.getItem("minihooked_token");
    if (!token) {
      const data = localStorage.getItem(WISHLIST_KEY);
      return data ? JSON.parse(data) : [];
    }

    try {
      const response = await fetch(BASE_URL, { headers: getHeaders() });
      const res = await response.json();
      if (res.success) {
        return res.data.wishlist || [];
      }
      return [];
    } catch (err) {
      console.error("Failed to load backend wishlist, falling back to cache:", err);
      const data = localStorage.getItem(WISHLIST_KEY);
      return data ? JSON.parse(data) : [];
    }
  },

  addWishlistItem: async (variantId) => {
    const token = localStorage.getItem("minihooked_token");
    if (!token) return null;

    try {
      const response = await fetch(`${BASE_URL}/items`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ variantId }),
      });
      const res = await response.json();
      if (res.success) return res.data.wishlist;
      return [];
    } catch (err) {
      console.error("Add wishlist item backend failure:", err);
      return [];
    }
  },

  removeWishlistItem: async (variantId) => {
    const token = localStorage.getItem("minihooked_token");
    if (!token) return null;

    try {
      const response = await fetch(`${BASE_URL}/items/${variantId}`, {
        method: "DELETE",
        headers: getHeaders(),
      });
      const res = await response.json();
      if (res.success) return res.data.wishlist;
      return [];
    } catch (err) {
      console.error("Delete wishlist item backend failure:", err);
      return [];
    }
  },

  moveWishlistItemToCart: async (variantId) => {
    const token = localStorage.getItem("minihooked_token");
    if (!token) return null;

    try {
      const response = await fetch(`${BASE_URL}/items/move-to-cart`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ variantId }),
      });
      const res = await response.json();
      if (res.success) return res.data.wishlist;
      return [];
    } catch (err) {
      console.error("Move wishlist to cart failure:", err);
      return [];
    }
  },

  clearWishlist: async () => {
    const token = localStorage.getItem("minihooked_token");
    if (!token) {
      localStorage.removeItem(WISHLIST_KEY);
      return [];
    }

    try {
      const response = await fetch(BASE_URL, {
        method: "DELETE",
        headers: getHeaders(),
      });
      const res = await response.json();
      if (res.success) return res.data.wishlist;
      return [];
    } catch (err) {
      console.error("Clear wishlist failure:", err);
      return [];
    }
  },

  // Pushes any guest (localStorage) wishlist items into the now-authenticated
  // user's backend wishlist, then clears the local guest cache. Call this
  // right after a successful login/register.
  mergeGuestWishlist: async () => {
    const data = localStorage.getItem(WISHLIST_KEY);
    if (!data) return;

    let guestItems;
    try {
      guestItems = JSON.parse(data);
    } catch {
      localStorage.removeItem(WISHLIST_KEY);
      return;
    }

    if (!Array.isArray(guestItems) || guestItems.length === 0) {
      localStorage.removeItem(WISHLIST_KEY);
      return;
    }

    for (const item of guestItems) {
      let variantId =
        item?.variantId || item?.variants?.[0]?.id || item?.product?.variants?.[0]?.id;
      const productId = item?.productId || item?.product?.id || item?.id;
      if (!variantId && productId && productId !== "undefined") {
        try {
          const res = await fetch(`${API_BASE}/products/${productId}`).then((r) => r.json());
          variantId = res?.data?.product?.variants?.[0]?.id;
        } catch {
          // Ignore invalid/deleted product during guest merge
        }
      }
      if (!variantId || variantId === "undefined") continue;
      try {
        await WishlistService.addWishlistItem(variantId);
      } catch (err) {
        console.error("Failed to merge guest wishlist item:", item, err);
      }
    }
    localStorage.removeItem(WISHLIST_KEY);
  },

  saveGuestWishlist: (wishlistItems) => {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlistItems));
  },
};

export default WishlistService;
