import multer from "multer";
import AppError from "../utils/AppError.js";

// Store the file in memory as a buffer so we can stream it straight to
// Cloudinary without ever writing it to disk.
const storage = multer.memoryStorage();

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const CUSTOM_ORDER_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

const fileFilter = (req, file, cb) => {
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    return cb(new AppError("Only JPG, PNG, WEBP or GIF images are allowed.", 400));
  }
  cb(null, true);
};

const customOrderFileFilter = (req, file, cb) => {
  if (!CUSTOM_ORDER_MIME_TYPES.includes(file.mimetype)) {
    return cb(new AppError("Only JPG, PNG, or WebP images are allowed.", 400));
  }
  cb(null, true);
};

export const detectImageMime = (buffer) => {
  if (!buffer || buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "image/png";
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE_BYTES, files: 6 },
});

export const uploadCustomOrderImageMiddleware = multer({
  storage,
  fileFilter: customOrderFileFilter,
  limits: { fileSize: MAX_FILE_SIZE_BYTES, files: 1 },
});

export default upload;
