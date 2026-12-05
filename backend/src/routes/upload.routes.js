import { Router } from "express";
import { uploadImages, uploadPaymentProof } from "../controllers/upload.controller.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = Router();

// Admin-only: upload up to 6 product images at once, field name "images"
router.post("/", authenticate, authorize("ADMIN"), upload.array("images", 6), uploadImages);
router.post("/payment-proof", authenticate, upload.single("images"), uploadPaymentProof);

export default router;
