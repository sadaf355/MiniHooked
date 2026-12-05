ALTER TABLE "Order" ADD COLUMN "inventoryDeducted" BOOLEAN NOT NULL DEFAULT false, ADD COLUMN "paymentUtr" TEXT, ADD COLUMN "paymentScreenshot" TEXT, ADD COLUMN "paymentRejectionReason" TEXT;
-- Existing active orders were already deducted by the previous checkout/status flow.
UPDATE "Order"
SET "inventoryDeducted" = true
WHERE "orderStatus" IN ('CONFIRMED', 'PROCESSING', 'PACKED', 'SHIPPED', 'DELIVERED');
