import rateLimit from "express-rate-limit";
import cors from "cors";
import helmet from "helmet";
import env from "../config/env.js";
import AppError from "../utils/AppError.js";

// CORS config option parameters
const corsOptions = {
  origin: (origin, callback) => {
    // Allow postman/curl requests in development (origin is undefined)
    if (
      (!origin && env.NODE_ENV !== "production") ||
      (env.NODE_ENV === "development" && origin) ||
      origin === env.CLIENT_URL
    ) {
      callback(null, true);
    } else {
      callback(new AppError("Not allowed by CORS policy coordinates.", 403));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With", "Accept"],
};

// Rate limiter configuration to prevent DDOS
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: env.NODE_ENV === "development" ? 10000 : 100, // limit each IP per window
  message: {
    success: false,
    message: "Too many requests from this IP. Please retry after 15 minutes.",
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => env.NODE_ENV === "development",
});

// Stricter rate limits specifically for sign-in/up routes
const authLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: env.NODE_ENV === "development" ? 1000 : 10, // limit login requests per hour
  message: {
    success: false,
    message: "Too many authentication attempts. Please retry after an hour.",
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => env.NODE_ENV === "development",
});

// Strict rate limit for public custom-order reference photo uploads
export const customOrderUploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: {
    success: false,
    message: "Too many image uploads. Please wait a few minutes and try again.",
    errors: [],
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const setupSecurityMiddlewares = (app) => {
  // Apply Helmet to set security HTTP headers
  app.use(helmet());

  // Apply CORS configurations
  app.use(cors(corsOptions));

  // Limit request rates globally
  app.use("/api", apiLimiter);

  // Apply stricter limits on login routes
  app.use("/api/v1/auth/login", authLimiter);
  app.use("/api/v1/auth/register", authLimiter);
};

export default setupSecurityMiddlewares;
