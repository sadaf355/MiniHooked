import { Router } from "express";
import { uploadCustomOrderImage } from "../controllers/upload.controller.js";
import { uploadCustomOrderImageMiddleware } from "../middleware/upload.js";
import { customOrderUploadLimiter } from "../middleware/security.js";

const router = Router();

// Public custom-order reference photo upload (guest or logged-in user)
router.post(
  "/upload-image",
  customOrderUploadLimiter,
  uploadCustomOrderImageMiddleware.single("image"),
  uploadCustomOrderImage,
);

export default router;
