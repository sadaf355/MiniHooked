import dotenv from "dotenv";
import { z } from "zod";
dotenv.config();
const emptyToUndefined = (v) => (typeof v === "string" && v.trim() === "" ? undefined : v);

const schema = z.object({
  PORT: z
    .string()
    .default("5000")
    .transform((v) => parseInt(v, 10)),
  NODE_ENV: z.enum(["development", "production", "test"], {
    required_error: "NODE_ENV must be set to development (local) or production (live site).",
    invalid_type_error: "NODE_ENV must be development, production or test.",
  }),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required."),
  JWT_SECRET: z.string().optional(),
  JWT_REFRESH_SECRET: z.string().optional(),
  JWT_EXPIRES_IN: z.string().default("15m"),
  JWT_REFRESH_EXPIRES_IN: z.string().default("7d"),
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  CLIENT_URL: z.preprocess(emptyToUndefined, z.string().url().optional()),
  ADMIN_EMAIL: z.preprocess(emptyToUndefined, z.string().email().optional()),
  ADMIN_PASSWORD: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().optional(),
  ADMIN_ALERT_EMAIL: z.preprocess(emptyToUndefined, z.string().email().optional()),
  TELEGRAM_BOT_TOKEN: z.string().optional(),
  TELEGRAM_CHAT_ID: z.string().optional(),
});
const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error(
    "Environment validation failed:",
    parsed.error.issues.map((x) => `${x.path.join(".")}: ${x.message}`).join("; "),
  );
  process.exit(1);
}
const value = parsed.data;
if (value.NODE_ENV === "production") {
  const errors = [];
  for (const key of ["JWT_SECRET", "JWT_REFRESH_SECRET"])
    if (!value[key] || value[key].length < 32)
      errors.push(`${key} must be set and contain at least 32 characters`);
  if (!value.CLIENT_URL) errors.push("CLIENT_URL must be set to the production website origin");
  if (!value.ADMIN_EMAIL || !value.ADMIN_PASSWORD)
    errors.push("ADMIN_EMAIL and ADMIN_PASSWORD must be explicitly set for production seeding");
  if (
    value.ADMIN_PASSWORD &&
    (value.ADMIN_PASSWORD.length < 12 ||
      !/[A-Z]/.test(value.ADMIN_PASSWORD) ||
      !/[a-z]/.test(value.ADMIN_PASSWORD) ||
      !/[0-9]/.test(value.ADMIN_PASSWORD) ||
      !/[^A-Za-z0-9]/.test(value.ADMIN_PASSWORD))
  )
    errors.push(
      "ADMIN_PASSWORD must be at least 12 characters and include upper/lowercase letters, a number and a symbol",
    );
  if (value.JWT_SECRET && value.JWT_SECRET === value.JWT_REFRESH_SECRET)
    errors.push("JWT secrets must be different");
  if (errors.length) {
    console.error("Production configuration invalid:\n- " + errors.join("\n- "));
    process.exit(1);
  }
}
if (value.CLIENT_URL) value.CLIENT_URL = new URL(value.CLIENT_URL).origin;
if (value.NODE_ENV !== "production") {
  value.JWT_SECRET ||= "development-only-access-secret-change-before-production-32";
  value.JWT_REFRESH_SECRET ||= "development-only-refresh-secret-change-before-production-32";
  value.CLIENT_URL ||= "http://localhost:5173";
}
export const env = value;
export default env;
