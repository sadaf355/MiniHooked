/*
  Warnings:

  - You are about to drop the column `inStock` on the `Inventory` table. All the data in the column will be lost.
  - You are about to drop the column `createdAtDb` on the `ProductVariant` table. All the data in the column will be lost.
  - The `createdAt` column on the `ProductVariant` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - Added the required column `priceAtAdded` to the `CartItem` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `paymentMethod` on the `Order` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('UPI', 'RAZORPAY', 'COD', 'BANK_TRANSFER');

-- AlterTable
ALTER TABLE "CartItem" ADD COLUMN     "priceAtAdded" DOUBLE PRECISION NOT NULL;

-- AlterTable
ALTER TABLE "CustomOrderRequest" ADD COLUMN     "adminAssignedDate" TIMESTAMP(3),
ADD COLUMN     "completedDate" TIMESTAMP(3),
ADD COLUMN     "customerApproved" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Inventory" DROP COLUMN "inStock";

-- AlterTable
ALTER TABLE "Order" DROP COLUMN "paymentMethod",
ADD COLUMN     "paymentMethod" "PaymentMethod" NOT NULL;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "searchKeywords" TEXT[];

-- AlterTable
ALTER TABLE "ProductImage" ADD COLUMN     "isPrimary" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "ProductVariant" DROP COLUMN "createdAtDb",
ADD COLUMN     "height" DOUBLE PRECISION,
ADD COLUMN     "length" DOUBLE PRECISION,
ADD COLUMN     "weight" DOUBLE PRECISION,
ADD COLUMN     "width" DOUBLE PRECISION,
DROP COLUMN "createdAt",
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "StoreSetting" ADD COLUMN     "facebookUrl" TEXT,
ADD COLUMN     "favicon" TEXT,
ADD COLUMN     "freeShippingAbove" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
ADD COLUMN     "instagramUrl" TEXT,
ADD COLUMN     "maintenanceMode" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "shippingCharge" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
ADD COLUMN     "supportEmail" TEXT,
ADD COLUMN     "whatsappNumber" TEXT;
