import { v2 as cloudinary } from "cloudinary";
import env from "./env.js";
import logger from "./logger.js";

// Initialize Cloudinary SDK configuration
if (env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  logger.info("☁️ Cloudinary SDK credentials configured successfully.");
} else {
  logger.warn(
    "⚠️ Cloudinary variables missing. Media upload operations will fall back to local disk storage.",
  );
}

export default cloudinary;
