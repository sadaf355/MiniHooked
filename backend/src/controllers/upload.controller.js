import crypto from "crypto";
import cloudinary from "../config/cloudinary.js";
import AppError from "../utils/AppError.js";
import { sendSuccess } from "../utils/response.js";
import { detectImageMime } from "../middleware/upload.js";
import prisma from "../config/database.js";
const getStoreFolder = async (suffix) => {
  const setting = await prisma.storeSetting.findFirst({ select: { storeName: true } });
  const name =
    (setting?.storeName || "store")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "store";
  return `${name}/${suffix}`;
};

/**
 * Streams a single file buffer to Cloudinary and resolves with the result.
 */
const streamToCloudinary = (buffer, folder, options = {}) =>
  new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "image", ...options },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      },
    );
    uploadStream.end(buffer);
  });

/**
 * Controller: Upload one or more product images (ADMIN only).
 * Accepts multipart/form-data under the field name "images" (up to 6 files).
 * Returns Cloudinary URLs the frontend can attach to a product.
 */
export const uploadImages = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      throw new AppError("No image files were provided.", 400);
    }

    if (!cloudinary.config().cloud_name) {
      throw new AppError(
        "Image storage is not configured on the server. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.",
        500,
      );
    }

    const results = await Promise.all(
      req.files.map(async (file) =>
        streamToCloudinary(file.buffer, await getStoreFolder("products")),
      ),
    );

    const images = results.map((r) => ({
      imageUrl: r.secure_url,
      publicId: r.public_id,
    }));

    return sendSuccess(res, "Images uploaded successfully.", { images }, 201);
  } catch (err) {
    next(err);
  }
};

export const uploadPaymentProof = async (req, res, next) => {
  try {
    if (!req.file) throw new AppError("Choose a payment screenshot to upload.", 400);
    if (!cloudinary.config().cloud_name)
      throw new AppError("Payment image storage is not configured.", 500);
    const result = await streamToCloudinary(
      req.file.buffer,
      await getStoreFolder("payment-proofs"),
    );
    return sendSuccess(res, "Payment screenshot uploaded.", { imageUrl: result.secure_url }, 201);
  } catch (err) {
    next(err);
  }
};

export const uploadCustomOrderImage = async (req, res, next) => {
  try {
    if (!req.file) {
      throw new AppError("Please choose an image to upload.", 400);
    }

    const detectedMime = detectImageMime(req.file.buffer);
    if (!detectedMime) {
      throw new AppError(
        "Invalid image file. Only real JPG, PNG, or WebP images are allowed.",
        400,
      );
    }

    if (!cloudinary.config().cloud_name) {
      throw new AppError("Image storage is not configured on the server.", 500);
    }

    const result = await streamToCloudinary(req.file.buffer, "custom-orders", {
      public_id: crypto.randomUUID(),
      transformation: [{ width: 1600, crop: "limit" }],
    });

    return sendSuccess(res, "Reference image uploaded successfully.", { url: result.secure_url }, 201);
  } catch (err) {
    next(err);
  }
};

export default { uploadImages, uploadPaymentProof, uploadCustomOrderImage };
