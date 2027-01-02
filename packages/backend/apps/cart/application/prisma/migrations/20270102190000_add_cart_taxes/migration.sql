-- A completed cart keeps its taxes, and nobody can say now which ones it had.
-- No released version lets a user complete a cart, so there should be none.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM "Cart" WHERE "completed_at" IS NOT NULL) THEN
    RAISE EXCEPTION 'Found completed carts without taxes. Decide what to do with them, and run the migration again.';
  END IF;
END
$$;

-- CreateEnum
CREATE TYPE "CartTaxEffect" AS ENUM ('charge', 'withhold', 'report');

-- CreateEnum
CREATE TYPE "CartUntaxedCategory" AS ENUM ('zeroRated', 'exempt', 'reverseCharge', 'intraCommunity', 'export', 'outOfScope');

-- AlterTable
ALTER TABLE "Cart" ADD COLUMN     "prices_include_tax" BOOLEAN,
ADD COLUMN     "taxed_on" DATE,
ADD COLUMN     "total_value" BIGINT;

-- AlterTable
ALTER TABLE "CartShippingMethod" ADD COLUMN     "origin_city" VARCHAR(128),
ADD COLUMN     "origin_country_code" VARCHAR(2),
ADD COLUMN     "origin_postal_code" VARCHAR(16),
ADD COLUMN     "origin_province_code" VARCHAR(3),
ADD COLUMN     "stock_location_id" UUID;

-- CreateTable
CREATE TABLE "CartTaxLine" (
    "id" UUID NOT NULL,
    "cart_id" UUID NOT NULL,
    "cart_item_id" UUID,
    "cart_shipping_method_id" UUID,
    "tax_id" UUID NOT NULL,
    "tax_rule_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "effect" "CartTaxEffect" NOT NULL,
    "is_included" BOOLEAN NOT NULL,
    "rate_value" BIGINT,
    "rate_decimals" INTEGER,
    "untaxed_category" "CartUntaxedCategory",
    "untaxed_reason_code" TEXT,
    "untaxed_reason" TEXT,
    "taxable_amount_value" BIGINT NOT NULL,
    "amount_value" BIGINT NOT NULL,
    "amount_decimals" INTEGER NOT NULL,

    CONSTRAINT "CartTaxLine_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CartTaxLine_cart_id_idx" ON "CartTaxLine"("cart_id");

-- AddForeignKey
ALTER TABLE "CartTaxLine" ADD CONSTRAINT "CartTaxLine_cart_id_fkey" FOREIGN KEY ("cart_id") REFERENCES "Cart"("id") ON DELETE CASCADE ON UPDATE CASCADE;

