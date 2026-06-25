/*
  Warnings:

  - You are about to drop the column `efficiency` on the `Product` table. All the data in the column will be lost.
  - You are about to drop the column `power` on the `Product` table. All the data in the column will be lost.
  - You are about to drop the column `price` on the `Product` table. All the data in the column will be lost.
  - You are about to drop the column `specs` on the `Product` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Product" DROP COLUMN "efficiency",
DROP COLUMN "power",
DROP COLUMN "price",
DROP COLUMN "specs",
ADD COLUMN     "powerRange" TEXT;

-- CreateTable
CREATE TABLE "PowerModel" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "power" TEXT,
    "details" JSONB,
    "productId" TEXT NOT NULL,

    CONSTRAINT "PowerModel_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "PowerModel" ADD CONSTRAINT "PowerModel_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
