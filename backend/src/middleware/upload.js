import multer from "multer";
import AppError from "../utils/AppError.js";

// Store the file in memory as a buffer so we can stream it straight to
// Cloudinary without ever writing it to disk.
const storage = multer.memoryStorage();

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

const fileFilter = (req, file, cb) => {
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    return cb(new AppError("Only JPG, PNG, WEBP or GIF images are allowed.", 400));
  }
  cb(null, true);
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE_BYTES, files: 6 },
});

export default upload;
