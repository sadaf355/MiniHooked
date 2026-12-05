import prisma from "../config/database.js";
import AppError from "../utils/AppError.js";

/**
 * Helper: Find or create user cart
 */
const getOrCreateCart = async (userId) => {
  let cart = await prisma.cart.findUnique({
    where: { userId },
  });
  if (!cart) {
    cart = await prisma.cart.create({
      data: { userId },
    });
  }
  return cart;
};

/**
 * Service: Load user cart with itemizations and price summaries calculations
 */
export const getCart = async (userId) => {
  const cart = await getOrCreateCart(userId);

  const items = await prisma.cartItem.findMany({
    where: { cartId: cart.id },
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

  // Calculate pricing summaries
  let subtotal = 0;
  const formattedItems = items
    .filter((item) => item.variant && item.variant.product && !item.variant.product.deletedAt)
    .map((item) => {
      const itemSubtotal = item.variant.price * item.quantity;
      subtotal += itemSubtotal;

      return {
        id: item.id,
        variantId: item.variantId,
        productId: item.variant.productId,
        quantity: item.quantity,
        priceAtAdded: item.priceAtAdded,
        currentPrice: item.variant.price,
        name: item.variant.product.name,
        color: item.variant.color,
        size: item.variant.size,
        sku: item.variant.sku,
        image: item.variant.product.images[0]?.imageUrl || "",
        stock: item.variant.inventory?.quantity || 0,
        subtotal: itemSubtotal,
      };
    });

  // Dynamic store parameters: Load shipping & tax parameters from StoreSetting database
  const settings = await prisma.storeSetting.findFirst();
  const freeThreshold = settings?.freeShippingAbove ?? 0;
  const flatShipping = settings?.shippingCharge ?? 0;
  const taxPercentage = settings?.taxRate ?? 0;

  const shippingCharge = subtotal >= freeThreshold || subtotal === 0 ? 0.0 : flatShipping;
  const tax = parseFloat((subtotal * taxPercentage).toFixed(2));
  const total = parseFloat((subtotal + shippingCharge + tax).toFixed(2));

  return {
    cartId: cart.id,
    items: formattedItems,
    subtotal,
    shippingCharge,
    tax,
    total,
  };
};

/**
 * Service: Insert item to cart with inventory validation
 */
export const addCartItem = async (userId, variantId, quantity) => {
  const cart = await getOrCreateCart(userId);

  // Validate variant inventory stock levels
  const variant = await prisma.productVariant.findUnique({
    where: { id: variantId },
    include: { inventory: true },
  });

  if (!variant) {
    throw new AppError("Product variant not found.", 404);
  }

  const requestedQty = parseInt(quantity);
  const stock = variant.inventory?.quantity || 0;

  // Check if item already exists in cart
  const existingItem = await prisma.cartItem.findFirst({
    where: { cartId: cart.id, variantId },
  });

  const finalQty = (existingItem?.quantity || 0) + requestedQty;

  if (finalQty > stock) {
    throw new AppError(`Overselling blocked. Only ${stock} items available in stock.`, 400);
  }

  if (existingItem) {
    await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: finalQty },
    });
  } else {
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        variantId,
        quantity: requestedQty,
        priceAtAdded: variant.price,
      },
    });
  }

  return getCart(userId);
};

/**
 * Service: Update item count in cart
 */
export const updateCartItem = async (userId, variantId, quantity) => {
  const cart = await getOrCreateCart(userId);
  const finalQty = parseInt(quantity);

  if (finalQty <= 0) {
    return removeCartItem(userId, variantId);
  }

  // Validate variant inventory stock levels
  const variant = await prisma.productVariant.findUnique({
    where: { id: variantId },
    include: { inventory: true },
  });

  if (!variant) {
    throw new AppError("Product variant not found.", 404);
  }

  const stock = variant.inventory?.quantity || 0;
  if (finalQty > stock) {
    throw new AppError(`Cannot set quantity. Only ${stock} items available in stock.`, 400);
  }

  const existingItem = await prisma.cartItem.findFirst({
    where: { cartId: cart.id, variantId },
  });

  if (!existingItem) {
    throw new AppError("Item not found in cart.", 404);
  }

  await prisma.cartItem.update({
    where: { id: existingItem.id },
    data: { quantity: finalQty },
  });

  return getCart(userId);
};

/**
 * Service: Delete item from cart
 */
export const removeCartItem = async (userId, variantId) => {
  const cart = await getOrCreateCart(userId);

  await prisma.cartItem.deleteMany({
    where: { cartId: cart.id, variantId },
  });

  return getCart(userId);
};

/**
 * Service: Clear entire cart
 */
export const clearCart = async (userId) => {
  const cart = await getOrCreateCart(userId);

  await prisma.cartItem.deleteMany({
    where: { cartId: cart.id },
  });

  return getCart(userId);
};

export default {
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart,
};
