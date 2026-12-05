import React, { createContext, useState, useEffect, useContext } from "react";
import { WishlistService } from "../services";
import { useAuth } from "./AuthContext";

const WishlistContext = createContext();

const normalizeWishlistItem = (item) => {
  if (!item) return null;
  return {
    ...item,
    id: item.productId, // mapping matching the expected client checks
    price: item.price,
    images: item.image ? [item.image] : [],
  };
};

export const WishlistProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Sync / Load wishlist on mount, and again whenever auth state changes so a
  // guest-wishlist merge on login shows up immediately.
  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        setLoading(true);
        const data = await WishlistService.getWishlist();
        if (Array.isArray(data)) {
          setWishlistItems(data.map(normalizeWishlistItem));
        }
      } catch (err) {
        console.error("Failed to load wishlist:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchWishlist();
  }, [isAuthenticated]);

  const toggleWishlist = async (product) => {
    const token = localStorage.getItem("minihooked_token");
    const variantId = product.variants?.[0]?.id || product.id;
    const productId = product.productId || product.id;

    if (token) {
      try {
        const exists = wishlistItems.some(
          (item) => item.productId === productId || item.variantId === variantId,
        );
        let data;
        if (exists) {
          data = await WishlistService.removeWishlistItem(variantId);
        } else {
          data = await WishlistService.addWishlistItem(variantId);
        }
        if (Array.isArray(data)) {
          setWishlistItems(data.map(normalizeWishlistItem));
        }
      } catch (err) {
        console.error("Failed to toggle wishlist item:", err);
      }
    } else {
      // Guest local storage fallback
      const exists = wishlistItems.some((item) => item.id === product.id);
      let updated;
      if (exists) {
        updated = wishlistItems.filter((item) => item.id !== product.id);
      } else {
        updated = [...wishlistItems, product];
      }
      setWishlistItems(updated);
      WishlistService.saveGuestWishlist(updated);
    }
  };

  const isInWishlist = (productId) => {
    return wishlistItems.some((item) => item.productId === productId || item.id === productId);
  };

  const clearWishlist = async () => {
    const token = localStorage.getItem("minihooked_token");
    if (token) {
      await WishlistService.clearWishlist();
    } else {
      WishlistService.saveGuestWishlist([]);
    }
    setWishlistItems([]);
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        wishlistCount: wishlistItems.length,
        toggleWishlist,
        isInWishlist,
        clearWishlist,
        loading,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
};
export default WishlistContext;
