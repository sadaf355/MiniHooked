import express from "express";
import cookieParser from "cookie-parser";
import compression from "compression";
import path from "path";

// Configuration & Middlewares imports
import env from "./config/env.js";
import { requestLogger } from "./middleware/requestLogger.js";
import { setupSecurityMiddlewares } from "./middleware/security.js";
import { globalErrorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import apiRouter from "./routes/index.js";

const app = express();

// Trust first reverse proxy hop (Render) so req.ip and express-rate-limit read client IP safely
app.set("trust proxy", 1);

// 1. Setup Request Logging (Morgan + Winston)
app.use(requestLogger);

// 2. Setup Security Middlewares (Helmet, CORS, Rate Limiters)
setupSecurityMiddlewares(app);

// 3. Setup Response Compression
app.use(compression());

// 4. Setup Input Parsers
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

// 5. Serve static files from uploads folder
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Boutique server loom is spinning normally.",
    timestamp: new Date().toISOString(),
    env: env.NODE_ENV,
  });
});

// 6. Mount Versioned Router
app.use("/api/v1", apiRouter);

// 7. Route Not Found (404) Catcher
app.use(notFoundHandler);

// 8. Global Error Handler middleware
app.use(globalErrorHandler);

export default app;
