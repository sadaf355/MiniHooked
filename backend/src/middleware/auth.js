import jwt from "jsonwebtoken";
import env from "../config/env.js";
import prisma from "../config/database.js";
import AppError from "../utils/AppError.js";

/**
 * Middleware: Verify Access Token and attach User to Request
 */
export const authenticate = async (req, res, next) => {
  try {
    let token = null;

    // 1. Check for Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }
    // 2. Check for cookie fallback
    else if (req.cookies && req.cookies.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      throw new AppError("Access token is missing. Please authenticate.", 401);
    }

    // 3. Verify JWT
    let decoded;
    try {
      decoded = jwt.verify(token, env.JWT_SECRET);
    } catch (err) {
      if (err.name === "TokenExpiredError") {
        throw new AppError("Authentication failed. Session has expired.", 401);
      }
      throw new AppError("Authentication failed. Invalid login token.", 401);
    }

    // 4. Retrieve user from database (checking soft delete)
    const user = await prisma.user.findFirst({
      where: {
        id: decoded.id,
        deletedAt: null,
      },
    });

    if (!user) {
      throw new AppError("User session no longer exists.", 401);
    }

    if (user.isBlocked) {
      throw new AppError("Your account has been blocked by administrators.", 403);
    }

    // Attach user payload
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

export const optionalAuthenticate = async (req, res, next) => {
  try {
    let token = null;
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    } else if (req.cookies && req.cookies.accessToken) {
      token = req.cookies.accessToken;
    }
    if (!token) return next();

    const decoded = jwt.verify(token, env.JWT_SECRET);
    const user = await prisma.user.findFirst({
      where: { id: decoded.id, deletedAt: null },
    });
    if (user && !user.isBlocked) req.user = user;
  } catch {
    // Public callers proceed without req.user if token is missing or invalid
  }
  return next();
};

/**
 * Middleware: Role Authorization Gate
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError("User is not authenticated.", 401));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new AppError("Access denied. You are not authorized to view this resource.", 403),
      );
    }

    next();
  };
};

export default {
  authenticate,
  optionalAuthenticate,
  authorize,
};
