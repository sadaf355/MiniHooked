import { Router } from "express";
import {
  createMessage,
  getMessages,
  markAsRead,
  deleteMessage,
} from "../controllers/contactMessage.controller.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

// Public route for submitting contact form
router.post("/", createMessage);

// Admin protected routes for message inbox
router.get("/", authenticate, authorize("ADMIN"), getMessages);
router.put("/:id/read", authenticate, authorize("ADMIN"), markAsRead);
router.delete("/:id", authenticate, authorize("ADMIN"), deleteMessage);

export default router;
