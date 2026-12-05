import { Router } from "express";
import { getCustomers, setCustomerBlockedStatus } from "../controllers/user.controller.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

// All routes here are admin-only - viewing/managing real customer accounts.
router.use(authenticate, authorize("ADMIN"));

router.get("/customers", getCustomers);
router.patch("/customers/:id/block-status", setCustomerBlockedStatus);

export default router;
