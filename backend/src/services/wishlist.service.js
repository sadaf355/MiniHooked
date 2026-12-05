import prisma from "../config/database.js";
import AppError from "../utils/AppError.js";
import { addCartItem } from "./cart.service.js";

/**
 * Helper: Find or create user wishlist
 */
const getOrCreateWishlist = async (userId) => {
  let wishlist = await prisma.wishlist.findUnique({
    where: { userId },
  });
  if (!wishlist) {
    wishlist = await prisma.wishlist.create({
      data: { userId },
    });
  }
  return wishlist;
};

/**
 * Service: Load user wishlist items
 */
export const getWishlist = async (userId) => {
  const wishlist = await getOrCreateWishlist(userId);

  const items = await prisma.wishlistItem.findMany({
    where: { wishlistId: wishlist.id },
    include: {
      variant: {
        include: {
          product: {
            include: {
              images: { where: { isPrimary: true } },
            },
          },
          inventory: true,
        },
      },
    },
  });

  return items
    .filter((item) => item.variant && item.variant.product && !item.variant.product.deletedAt)
    .map((item) => ({
      id: item.id,
      variantId: item.variantId,
      productId: item.variant.productId,
      name: item.variant.product.name,
      color: item.variant.color,
      size: item.variant.size,
      price: item.variant.price,
      sku: item.variant.sku,
      image: item.variant.product.images[0]?.imageUrl || "",
      stock: item.variant.inventory?.quantity || 0,
    }));
};

/**
 * Service: Add item to wishlist
 */
export const addWishlistItem = async (userId, variantId) => {
  const wishlist = await getOrCreateWishlist(userId);

  const existing = await prisma.wishlistItem.findFirst({
    where: { wishlistId: wishlist.id, variantId },
  });

  if (!existing) {
    await prisma.wishlistItem.create({
      data: { wishlistId: wishlist.id, variantId },
    });
  }

  return getWishlist(userId);
};

/**
 * Service: Remove item from wishlist
 */
export const removeWishlistItem = async (userId, variantId) => {
  const wishlist = await getOrCreateWishlist(userId);

  await prisma.wishlistItem.deleteMany({
    where: { wishlistId: wishlist.id, variantId },
  });

  return getWishlist(userId);
};

/**
 * Service: Clear entire wishlist
 */
export const clearWishlist = async (userId) => {
  const wishlist = await getOrCreateWishlist(userId);

  await prisma.wishlistItem.deleteMany({
    where: { wishlistId: wishlist.id },
  });

  return getWishlist(userId);
};

/**
 * Service: Move item from wishlist to cart
 */
export const moveWishlistItemToCart = async (userId, variantId) => {
  const wishlist = await getOrCreateWishlist(userId);

  // 1. Verify item exists in wishlist
  const item = await prisma.wishlistItem.findFirst({
    where: { wishlistId: wishlist.id, variantId },
  });

  if (!item) {
    throw new AppError("Item not found in wishlist.", 404);
  }

  // 2. Add to Cart (using transaction-friendly logic inside cart.service)
  await addCartItem(userId, variantId, 1);

  // 3. Remove from Wishlist
  await prisma.wishlistItem.delete({
    where: { id: item.id },
  });

  return getWishlist(userId);
};

export default {
  getWishlist,
  addWishlistItem,
  removeWishlistItem,
  clearWishlist,
  moveWishlistItemToCart,
};
