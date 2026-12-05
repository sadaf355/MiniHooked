import { Router } from "express";
import {
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
} from "../controllers/address.controller.js";
import { validate } from "../middleware/validate.js";
import { authenticate } from "../middleware/auth.js";
import { addressSchema, addressUpdateSchema, paramsIdSchema } from "../validators/schemas.js";

const router = Router();

// Every address route is scoped to the logged-in user's own addresses.
router.use(authenticate);

router.get("/", getAddresses);
router.post("/", validate(addressSchema), createAddress);
router.put("/:id", validate(paramsIdSchema), validate(addressUpdateSchema), updateAddress);
router.delete("/:id", validate(paramsIdSchema), deleteAddress);

export default router;
