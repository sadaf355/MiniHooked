import { PrismaClient } from "@prisma/client";
import logger from "./logger.js";
import env from "./env.js";

// Initialize Prisma client with log settings
export const prisma = new PrismaClient({
  log: env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
});

export const connectDatabase = async () => {
  try {
    // TODO: Verify actual PostgreSQL tables migrations once schemas are generated in subsequent phases
    await prisma.$connect();
    logger.info(
      "🔌 PostgreSQL database connection has been established successfully via Prisma Client.",
    );
  } catch (err) {
    logger.error(`❌ Failed to connect to PostgreSQL database: ${err.message}`);
    // Do not crash server in test environment
    if (env.NODE_ENV !== "test") {
      process.exit(1);
    }
  }
};

export default prisma;
