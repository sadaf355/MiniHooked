import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { sendPasswordResetEmail } from "./outboundNotifications.service.js";
import jwt from "jsonwebtoken";
import env from "../config/env.js";
import prisma from "../config/database.js";
import AppError from "../utils/AppError.js";
import { generateAccessToken, generateRefreshToken } from "../utils/security.js";

/**
 * Service: Register new customer, creating default Cart and Wishlist
 */
export const register = async ({ name, email, password, phone }) => {
  const existingUser = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });

  if (existingUser) {
    throw new AppError("Email address is already registered.", 400);
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  // Run in transaction to guarantee User + Cart + Wishlist setup
  const user = await prisma.$transaction(async (tx) => {
    const newUser = await tx.user.create({
      data: {
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        phone,
        role: "CUSTOMER",
        isVerified: true,
      },
    });

    await tx.cart.create({
      data: { userId: newUser.id },
    });

    await tx.wishlist.create({
      data: { userId: newUser.id },
    });

    return newUser;
  });

  // Generate tokens
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  // Save refresh token in database
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      token: refreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    },
  });

  return { user, accessToken, refreshToken };
};

/**
 * Service: Authenticate credentials and return tokens
 */
export const login = async (email, password) => {
  const user = await prisma.user.findFirst({
    where: {
      email: email.toLowerCase(),
      deletedAt: null,
    },
    include: {
      addresses: true,
    },
  });

  if (!user) {
    throw new AppError("Invalid email or password credentials.", 401);
  }

  if (user.isBlocked) {
    throw new AppError("Your account has been blocked by administrators.", 403);
  }

  const matches = await bcrypt.compare(password, user.password);
  if (!matches) {
    throw new AppError("Invalid email or password credentials.", 401);
  }

  // Update last login date
  await prisma.user.update({
    where: { id: user.id },
    data: { lastLogin: new Date() },
  });

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  // Store refresh token
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      token: refreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  return { user, accessToken, refreshToken };
};

/**
 * Service: Revoke token session
 */
export const logout = async (token) => {
  if (!token) return true;

  await prisma.refreshToken.deleteMany({
    where: { token },
  });

  return true;
};

/**
 * Service: Handle refresh token rotation and issue rotated tokens pair
 */
export const refresh = async (oldRefreshToken) => {
  const dbToken = await prisma.refreshToken.findUnique({
    where: { token: oldRefreshToken },
  });

  if (!dbToken) {
    throw new AppError("Refresh token has expired or is invalid.", 401);
  }

  if (new Date() > dbToken.expiresAt) {
    await prisma.refreshToken.delete({ where: { id: dbToken.id } });
    throw new AppError("Refresh token has expired.", 401);
  }

  let decoded;
  try {
    decoded = jwt.verify(oldRefreshToken, env.JWT_REFRESH_SECRET);
  } catch (err) {
    throw new AppError("Refresh token has expired or is invalid.", 401);
  }

  const user = await prisma.user.findFirst({
    where: { id: decoded.id, deletedAt: null },
  });

  if (!user || user.isBlocked) {
    throw new AppError("User account no longer active.", 401);
  }

  // Rotate Tokens: Delete old and insert new pair
  await prisma.refreshToken.delete({
    where: { id: dbToken.id },
  });

  const newAccessToken = generateAccessToken(user);
  const newRefreshToken = generateRefreshToken(user);

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      token: newRefreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
};

/**
 * Service: Load profile summaries and counts
 */
export const getCurrentUser = async (userId) => {
  const user = await prisma.user.findFirst({
    where: { id: userId, deletedAt: null },
    include: {
      addresses: true,
    },
  });

  if (!user) {
    throw new AppError("User not found.", 404);
  }

  // Get dynamic cart counts and total amounts
  const cartItems = await prisma.cartItem.findMany({
    where: { cart: { userId } },
    include: {
      variant: true,
    },
  });

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cartItems.reduce((sum, item) => sum + item.variant.price * item.quantity, 0);

  const wishlistCount = await prisma.wishlistItem.count({
    where: { wishlist: { userId } },
  });

  const notificationCount = await prisma.notification.count({
    where: { userId, isRead: false },
  });

  // Exclude password from output
  const { password, ...userWithoutPassword } = user;

  const userProfile = {
    ...userWithoutPassword,
    addresses: user.addresses || [],
  };

  return {
    user: userProfile,
    addresses: user.addresses || [],
    cartSummary: {
      count: cartCount,
      total: parseFloat(cartTotal.toFixed(2)),
    },
    wishlistSummary: {
      count: wishlistCount,
    },
    notificationCount,
  };
};

export const requestPasswordReset = async (email) => {
  const user = await prisma.user.findFirst({
    where: { email: email.toLowerCase(), deletedAt: null },
  });
  // Always return the same public response to avoid account enumeration.
  if (!user) return true;
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
  await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });
  await prisma.passwordResetToken.create({
    data: { userId: user.id, tokenHash, expiresAt: new Date(Date.now() + 30 * 60 * 1000) },
  });
  const base = env.CLIENT_URL || "http://localhost:5173";
  await sendPasswordResetEmail(user.email, user.name, `${base}/reset-password?token=${rawToken}`);
  return true;
};

export const resetPassword = async (token, password) => {
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const record = await prisma.passwordResetToken.findUnique({ where: { tokenHash } });
  if (!record || record.usedAt || record.expiresAt < new Date())
    throw new AppError(
      "This password reset link is invalid or has expired. Request a new one.",
      400,
    );
  const hashedPassword = await bcrypt.hash(password, 12);
  await prisma.$transaction([
    prisma.user.update({ where: { id: record.userId }, data: { password: hashedPassword } }),
    prisma.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
    prisma.refreshToken.deleteMany({ where: { userId: record.userId } }),
  ]);
  return true;
};

export const updateProfile = async (userId, profileData) => {
  const allowedFields = ["name", "phone", "profileImage"];
  const data = {};
  for (const key of allowedFields) {
    if (profileData[key] !== undefined) data[key] = profileData[key];
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data,
  });

  const { password, ...userWithoutPassword } = user;
  return userWithoutPassword;
};

export default {
  register,
  login,
  logout,
  refresh,
  getCurrentUser,
  updateProfile,
  requestPasswordReset,
  resetPassword,
};
