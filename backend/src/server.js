import app from "./app.js";
import env from "./config/env.js";
import logger from "./config/logger.js";
import { connectDatabase, prisma } from "./config/database.js";

// Handle uncaught exceptions to prevent silent states corruptions
process.on("uncaughtException", (err) => {
  logger.error(`❌ Uncaught Exception: ${err.message}\nStack: ${err.stack}`);
  logger.warn("Server shutting down due to uncaught exception...");
  process.exit(1);
});

const startServer = async () => {
  // 1. Establish database connection pool
  await connectDatabase();

  // 2. Start HTTP server listener
  const server = app.listen(env.PORT, () => {
    logger.info(
      `🚀 Store backend running in [${env.NODE_ENV}] mode on http://localhost:${env.PORT}`,
    );
  });

  // Handle unhandled promise rejections gracefully
  process.on("unhandledRejection", (err) => {
    logger.error(`❌ Unhandled Rejection: ${err.message}`);
    logger.warn("Closing server and cleaning database connection pool...");

    server.close(async () => {
      await prisma.$disconnect();
      logger.info("Server closed successfully.");
      process.exit(1);
    });
  });
};

startServer();
