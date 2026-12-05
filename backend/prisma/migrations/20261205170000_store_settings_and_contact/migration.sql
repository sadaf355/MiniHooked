-- Add storefront content, tax, UPI and policy columns to StoreSetting
ALTER TABLE "StoreSetting"
  ADD COLUMN IF NOT EXISTS "aboutImage" TEXT,
  ADD COLUMN IF NOT EXISTS "aboutPolicy" TEXT,
  ADD COLUMN IF NOT EXISTS "faqs" JSONB,
  ADD COLUMN IF NOT EXISTS "heroSlides" JSONB,
  ADD COLUMN IF NOT EXISTS "highlights" JSONB,
  ADD COLUMN IF NOT EXISTS "instagramGallery" JSONB,
  ADD COLUMN IF NOT EXISTS "privacyPolicy" TEXT,
  ADD COLUMN IF NOT EXISTS "refundPolicy" TEXT,
  ADD COLUMN IF NOT EXISTS "shippingPolicy" TEXT,
  ADD COLUMN IF NOT EXISTS "tagline" TEXT,
  ADD COLUMN IF NOT EXISTS "taxRate" DOUBLE PRECISION NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "termsPolicy" TEXT,
  ADD COLUMN IF NOT EXISTS "upiVpa" TEXT,
  ALTER COLUMN "storeName" SET DEFAULT 'My Store';

-- Create ContactMessage table for storefront contact form submissions
CREATE TABLE IF NOT EXISTS "ContactMessage" (
  "id" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "message" TEXT NOT NULL,
  "isRead" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ContactMessage_pkey" PRIMARY KEY ("id")
);
