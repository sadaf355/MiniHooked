import logger from "../config/logger.js";
import env from "../config/env.js";
import { sendError } from "../utils/response.js";

export const globalErrorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  // Development vs Production error logging
  if (env.NODE_ENV === "development") {
    logger.error(
      `💥 Error [${err.statusCode}] at ${req.method} ${req.url}: ${err.message}\nStack: ${err.stack}`,
    );
  } else {
    logger.error(`💥 Error [${err.statusCode}] at ${req.method} ${req.url}: ${err.message}`);
  }

  // 1. Trap Zod validation errors
  if (err.name === "ZodError" || (err.issues && Array.isArray(err.issues))) {
    const formattedErrors = err.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
    return sendError(res, "Request parameters validation failed.", formattedErrors, 400);
  }

  // 2. Trap Prisma ORM Database Errors
  if (err.code && err.code.startsWith("P")) {
    let message = "A database integrity constraint occurred.";
    let statusCode = 400;
    const errors = [];

    if (err.code === "P2002") {
      const field = err.meta?.target?.join(".") || "field";
      message = `A record with this ${field} already exists.`;
      errors.push({ field, message });
    } else if (err.code === "P2025") {
      message = "The requested database record does not exist.";
      statusCode = 404;
    }

    return sendError(res, message, errors, statusCode);
  }

  // 3. Trap JWT Verification Errors
  if (err.name === "JsonWebTokenError") {
    return sendError(res, "Authentication failed. Invalid login token.", [], 401);
  }
  if (err.name === "TokenExpiredError") {
    return sendError(res, "Authentication failed. Session has expired.", [], 401);
  }

  // 4. Trap Multer File Upload Errors
  if (err.code === "LIMIT_FILE_SIZE") {
    return sendError(res, "File exceeds size limits. Maximum allowed is 5MB.", [], 413);
  }
  if (err.name === "MulterError") {
    return sendError(res, err.message || "Invalid file upload.", [], 400);
  }

  // 5. Handle Custom AppError Operational failures
  if (err.isOperational) {
    return sendError(res, err.message, err.errors, err.statusCode);
  }

  // 6. Catch-all: Unexpected server crashes (masking internal stacks in production)
  const fallbackMessage =
    env.NODE_ENV === "production"
      ? "An unexpected error occurred on our server loom."
      : err.message;

  return sendError(res, fallbackMessage, [], err.statusCode);
};

// 404 Route Catcher middleware
export const notFoundHandler = (req, res, next) => {
  const error = new Error(
    `Route coordinates [${req.method} ${req.originalUrl}] not found on this loom.`,
  );
  error.statusCode = 404;
  next(error);
};

export default {
  globalErrorHandler,
  notFoundHandler,
};
