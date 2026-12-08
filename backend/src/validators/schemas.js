import { z } from "zod";
import env from "../config/env.js";

// Base validation patterns
const idPattern = z.string().min(1, "Identifier ID is required.");
const emailPattern = z.string().email("Please provide a valid email address coordinates.");
const passwordPattern = z
  .string()
  .min(8, "Password must contain at least 8 characters.")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter.")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter.")
  .regex(/[0-9]/, "Password must contain at least one number.")
  .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character.");

const phonePattern = z
  .string()
  .regex(/^\+?[\d\s-]{7,15}$/, "Please enter a valid phone coordinate format.")
  .optional();

// 1. Authentication Validator schemas
export const registerSchema = z
  .object({
    body: z.object({
      name: z.string().min(2, "Full Name must contain at least 2 characters."),
      email: emailPattern,
      password: passwordPattern,
      confirmPassword: z.string().optional(),
      phone: phonePattern,
      rememberMe: z.boolean().optional(),
    }),
  })
  .refine(
    (data) => !data.body.confirmPassword || data.body.password === data.body.confirmPassword,
    {
      message: "Passwords do not match.",
      path: ["body", "confirmPassword"],
    },
  );

export const loginSchema = z.object({
  body: z.object({
    email: emailPattern,
    password: z.string().min(1, "Password is required."),
    rememberMe: z.boolean().optional(),
  }),
});

export const refreshSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(1, "Refresh token is required."),
  }),
});

export const forgotPasswordSchema = z.object({ body: z.object({ email: emailPattern }) });
export const resetPasswordSchema = z.object({
  body: z.object({ token: z.string().min(32), password: passwordPattern }),
});
export const returnRequestSchema = z.object({
  body: z.object({ reason: z.string().min(3).max(500), details: z.string().max(2000).optional() }),
});

// 2. Product Catalog Validator schemas
const variantSchema = z.object({
  color: z.string().optional(),
  size: z.string().optional(),
  price: z.number().positive("Variant price must be a positive number value."),
  sku: z.string().optional(),
  quantity: z.number().int().nonnegative("Stock quantity cannot be negative.").optional(),
});

const productImageSchema = z.object({
  imageUrl: z.string().url("A valid product image URL link is required."),
  isPrimary: z.boolean().optional(),
  displayOrder: z.number().int().optional(),
});

export const productSchema = z.object({
  body: z.object({
    name: z.string().min(3, "Product Name must contain at least 3 characters."),
    categoryId: z.string().min(1, "Category is required."),
    description: z.string().optional(),
    material: z.string().optional(),
    featured: z.boolean().optional(),
    isFeatured: z.boolean().optional(),
    bestSeller: z.boolean().optional(),
    newArrival: z.boolean().optional(),
    isNewArrival: z.boolean().optional(),
    price: z.number().optional(),
    quantity: z.number().optional(),
    colors: z.array(z.string()).optional(),
    sizes: z.array(z.string()).optional(),
    status: z.enum(["ACTIVE", "OUT_OF_STOCK", "ARCHIVED"]).optional(),
    images: z.array(z.union([z.string(), productImageSchema])).optional(),
    variants: z.array(variantSchema).optional(),
  }),
});

export const updateProductSchema = z.object({
  body: z.object({
    name: z.string().min(1).optional(),
    categoryId: z.string().optional(),
    description: z.string().optional(),
    material: z.string().optional(),
    featured: z.boolean().optional(),
    isFeatured: z.boolean().optional(),
    bestSeller: z.boolean().optional(),
    newArrival: z.boolean().optional(),
    isNewArrival: z.boolean().optional(),
    status: z.enum(["ACTIVE", "OUT_OF_STOCK", "ARCHIVED"]).optional(),
    price: z.number().optional(),
    quantity: z.number().optional(),
    image: z.string().optional(),
    images: z.array(z.union([z.string(), productImageSchema])).optional(),
    variants: z.array(variantSchema).optional(),
  }),
});

// 3. Category Validator schemas
export const categorySchema = z.object({
  body: z.object({
    name: z.string().min(2, "Category Name must contain at least 2 characters."),
    slug: z.string().optional(),
    image: z.string().optional(),
    description: z.string().optional(),
  }),
});

// 4. Order Checkout Validator schemas
export const orderSchema = z.object({
  body: z.object({
    addressId: idPattern,
    paymentMethod: z.enum(["UPI"], {
      errorMap: () => ({ message: "Only UPI payments are accepted." }),
    }),
    notes: z.string().optional().nullable(),
  }),
});

// 5. Custom Order Request Validator schemas
export const customOrderSchema = z.object({
  body: z.object({
    name: z.string().optional(),
    email: z.string().optional(),
    productType: z.string().optional(),
    description: z
      .string()
      .min(5, "Please supply at least 5 characters description of your stitch idea."),
    budget: z.union([z.number(), z.string()]).optional(),
    deadline: z.string().optional(),
    yarnColors: z.union([z.array(z.string()), z.string()]).optional(),
    preferredColors: z.union([z.array(z.string()), z.string()]).optional(),
    referenceImage: z
      .string()
      .optional()
      .nullable()
      .refine(
        (val) => {
          if (!val || !val.trim()) return true;
          const trimmed = val.trim();
          const cloudName = env.CLOUDINARY_CLOUD_NAME;
          if (!cloudName) return false;
          const allowedPrefix = `https://res.cloudinary.com/${cloudName}/`;
          return trimmed.startsWith(allowedPrefix);
        },
        {
          message: "Reference image must be an uploaded store image URL.",
        },
      ),
  }),
});

// 6. Review Validator schemas
export const reviewSchema = z.object({
  body: z.object({
    productId: z.string().optional(),
    userName: z.string().optional(),
    rating: z.number().int().min(1).max(5, "Rating scores must remain within 1 and 5 stars scale."),
    comment: z.string().optional(),
    review: z.string().optional(),
  }),
});

// 7. Address Book entry Validator schemas
export const addressSchema = z.object({
  body: z.object({
    fullName: z.string().min(2, "Full name is required for deliveries."),
    phone: z.string().min(7, "A valid contact phone is required."),
    house: z.string().min(1, "House/flat number is required."),
    street: z.string().min(3, "Street address is required."),
    area: z.string().optional(),
    city: z.string().min(2, "City is required."),
    state: z.string().min(2, "State is required."),
    country: z.string().optional(),
    pincode: z.string().min(4, "A valid PIN/postal code is required."),
    landmark: z.string().optional(),
    isDefault: z.boolean().optional(),
  }),
});

export const addressUpdateSchema = z.object({
  body: addressSchema.shape.body.partial(),
});

// 8. Profile Update Validator schema
export const profileUpdateSchema = z.object({
  body: z.object({
    name: z.string().min(2, "Full Name must contain at least 2 characters.").optional(),
    phone: phonePattern,
    profileImage: z.string().url("Profile image must be a valid URL.").optional().nullable(),
  }),
});

// Helper route param UUID validator
export const paramsIdSchema = z.object({
  params: z.object({
    id: idPattern,
  }),
});
export default {
  registerSchema,
  loginSchema,
  refreshSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  returnRequestSchema,
  productSchema,
  categorySchema,
  orderSchema,
  customOrderSchema,
  reviewSchema,
  addressSchema,
  addressUpdateSchema,
  profileUpdateSchema,
  paramsIdSchema,
};
