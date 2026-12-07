import React, { createContext, useState, useEffect, useContext, useMemo } from "react";
import { WishlistService, ProductService } from "../services";
import { useAuth } from "./AuthContext";
import { useProducts } from "./ProductsContext";

const WishlistContext = createContext();

const resolveIds = (item) => {
  if (!item || typeof item !== "object") return { productId: "", variantId: "" };
  const nestedProduct = item.product || item.variant?.product || null;
  const productId = String(
    item.productId || nestedProduct?.id || item.variant?.productId || item.id || "",
  ).trim();
  const validProductId =
    productId && productId !== "undefined" && productId !== "null" ? productId : "";
  const rawVariantId = String(
    item.variantId ||
      nestedProduct?.variants?.[0]?.id ||
      item.variants?.[0]?.id ||
      item.variant?.id ||
      "",
  ).trim();
  const variantId =
    rawVariantId && rawVariantId !== "undefined" && rawVariantId !== "null" ? rawVariantId : "";
  return {
    productId: validProductId,
    variantId,
  };
};

const normalizeWishlistItem = (item) => {
  if (!item || typeof item !== "object") return null;
  const nestedProduct = item.product || item.variant?.product || null;
  const { productId, variantId } = resolveIds(item);
  const name = item.name || nestedProduct?.name || item.variant?.product?.name || "Saved product";
  const image =
    item.image ||
    item.images?.[0] ||
    nestedProduct?.image ||
    nestedProduct?.images?.[0]?.imageUrl ||
    nestedProduct?.images?.[0] ||
    "";
  const images =
    Array.isArray(item.images) && item.images.length > 0
      ? item.images
      : Array.isArray(nestedProduct?.images) && nestedProduct.images.length > 0
        ? nestedProduct.images.map((img) => (typeof img === "string" ? img : img?.imageUrl)).filter(Boolean)
        : image
          ? [image]
          : [];
  const rawStock =
    item.stock ??
    item.quantity ??
    nestedProduct?.quantity ??
    item.variants?.[0]?.inventory?.quantity ??
    item.variant?.inventory?.quantity;
  const inStock =
    typeof item.inStock === "boolean"
      ? item.inStock
      : typeof rawStock === "number"
        ? rawStock > 0
        : typeof nestedProduct?.inStock === "boolean"
          ? nestedProduct.inStock
          : true;

  return {
    ...item,
    id: productId || item.id || "",
    productId,
    variantId,
    name,
    price: item.price ?? nestedProduct?.price ?? item.variant?.price ?? 0,
    category: item.category || nestedProduct?.category?.name || nestedProduct?.category || "",
    image,
    images,
    inStock,
    variants: item.variants || nestedProduct?.variants || (variantId ? [{ id: variantId }] : []),
    isUnavailable: !productId,
  };
};

export const WishlistProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const { products: catalogProducts, loading: catalogLoading } = useProducts();
  const [rawWishlistItems, setRawWishlistItems] = useState([]);
  const [fetchedProductsById, setFetchedProductsById] = useState({});
  const [unavailableIds, setUnavailableIds] = useState({});
  const [loading, setLoading] = useState(true);

  // Sync / Load wishlist on mount, and migrate legacy guest localStorage shapes.
  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        setLoading(true);
        const data = await WishlistService.getWishlist();
        if (Array.isArray(data)) {
          const normalized = data.map(normalizeWishlistItem).filter(Boolean);
          setRawWishlistItems(normalized);
          if (!localStorage.getItem("minihooked_token")) {
            const cleanedForStorage = normalized.filter((item) => item.productId || item.name);
            if (JSON.stringify(cleanedForStorage) !== JSON.stringify(data)) {
              WishlistService.saveGuestWishlist(cleanedForStorage);
            }
          }
        }
      } catch (err) {
        console.error("Failed to load wishlist:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchWishlist();
  }, [isAuthenticated]);

  // Verify any saved items not present in the first 100 catalog products (handles >100 items & deleted/hidden products).
  useEffect(() => {
    if (catalogLoading || rawWishlistItems.length === 0) return;
    const missingIds = rawWishlistItems
      .map((item) => item.productId)
      .filter(
        (pid) =>
          pid &&
          !catalogProducts.some((p) => p.id === pid) &&
          !fetchedProductsById[pid] &&
          !unavailableIds[pid],
      );
    const uniqueMissing = [...new Set(missingIds)];
    if (uniqueMissing.length === 0) return;

    let active = true;
    (async () => {
      const results = await Promise.all(
        uniqueMissing.map(async (pid) => ({ pid, prod: await ProductService.getProductById(pid) })),
      );
      if (!active) return;
      const found = {};
      const missing = {};
      for (const { pid, prod } of results) {
        if (prod) found[pid] = prod;
        else missing[pid] = true;
      }
      if (Object.keys(found).length > 0) {
        setFetchedProductsById((prev) => ({ ...prev, ...found }));
      }
      if (Object.keys(missing).length > 0) {
        setUnavailableIds((prev) => ({ ...prev, ...missing }));
      }
    })();
    return () => {
      active = false;
    };
  }, [catalogLoading, catalogProducts, rawWishlistItems, fetchedProductsById, unavailableIds]);

  // Keep guest localStorage enriched with live variantIds so legacy shapes merge cleanly on login.
  useEffect(() => {
    if (localStorage.getItem("minihooked_token") || rawWishlistItems.length === 0) return;
    let changed = false;
    const enriched = rawWishlistItems.map((item) => {
      if (item.variantId && item.variants?.length) return item;
      const live =
        catalogProducts.find((p) => p.id === item.productId) || fetchedProductsById[item.productId];
      const liveVariantId = live?.variants?.[0]?.id;
      if (liveVariantId && liveVariantId !== item.variantId) {
        changed = true;
        return {
          ...item,
          variantId: liveVariantId,
          variants: live.variants,
        };
      }
      return item;
    });
    if (changed) {
      setRawWishlistItems(enriched);
      WishlistService.saveGuestWishlist(enriched);
    }
  }, [rawWishlistItems, catalogProducts, fetchedProductsById]);

  const wishlistItems = useMemo(() => {
    return rawWishlistItems.map((item) => {
      if (!item.productId) {
        return { ...item, isUnavailable: true };
      }
      const live =
        catalogProducts.find((p) => p.id === item.productId) || fetchedProductsById[item.productId];
      if (live) {
        return {
          ...live,
          productId: live.id,
          variantId: item.variantId || live.variants?.[0]?.id || live.id,
          isUnavailable: false,
        };
      }
      return {
        ...item,
        isUnavailable: Boolean(unavailableIds[item.productId]),
      };
    });
  }, [rawWishlistItems, catalogProducts, fetchedProductsById, unavailableIds]);

  const toggleWishlist = async (product) => {
    const token = localStorage.getItem("minihooked_token");
    const { productId, variantId } = resolveIds(product);

    if (token) {
      try {
        const exists = rawWishlistItems.some(
          (item) =>
            (productId && (item.productId === productId || item.id === productId)) ||
            (variantId && item.variantId === variantId),
        );
        const matchingItem = rawWishlistItems.find(
          (item) =>
            (productId && (item.productId === productId || item.id === productId)) ||
            (variantId && item.variantId === variantId),
        );
        const targetVariantId = matchingItem?.variantId || variantId || productId;
        let data;
        if (exists) {
          data = await WishlistService.removeWishlistItem(targetVariantId);
        } else {
          data = await WishlistService.addWishlistItem(targetVariantId);
        }
        if (Array.isArray(data)) {
          setRawWishlistItems(data.map(normalizeWishlistItem).filter(Boolean));
        }
      } catch (err) {
        console.error("Failed to toggle wishlist item:", err);
      }
    } else {
      const exists = rawWishlistItems.some(
        (item) =>
          (productId && (item.productId === productId || item.id === productId)) ||
          (variantId && item.variantId === variantId) ||
          item === product,
      );
      let updated;
      if (exists) {
        updated = rawWishlistItems.filter(
          (item) =>
            !(
              (productId && (item.productId === productId || item.id === productId)) ||
              (variantId && item.variantId === variantId) ||
              item === product
            ),
        );
      } else {
        const normalizedNew = normalizeWishlistItem({
          ...product,
          productId: productId || product.id,
          variantId,
        });
        updated = normalizedNew ? [...rawWishlistItems, normalizedNew] : rawWishlistItems;
      }
      setRawWishlistItems(updated);
      WishlistService.saveGuestWishlist(updated);
    }
  };

  const isInWishlist = (productId) => {
    if (!productId) return false;
    return wishlistItems.some((item) => item.productId === productId || item.id === productId);
  };

  const clearWishlist = async () => {
    const token = localStorage.getItem("minihooked_token");
    if (token) {
      await WishlistService.clearWishlist();
    } else {
      WishlistService.saveGuestWishlist([]);
    }
    setRawWishlistItems([]);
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
