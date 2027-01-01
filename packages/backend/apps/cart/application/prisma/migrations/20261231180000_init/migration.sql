-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "CartAddressType" AS ENUM ('billing', 'shipping');

-- CreateTable
CREATE TABLE "StoreEntityRef" (
    "id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StoreEntityRef_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StoreEntityRefTombstone" (
    "id" UUID NOT NULL,
    "deleted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StoreEntityRefTombstone_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserEntityRef" (
    "id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserEntityRef_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserEntityRefTombstone" (
    "id" UUID NOT NULL,
    "deleted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserEntityRefTombstone_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Cart" (
    "id" UUID NOT NULL,
    "store_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "country_code" VARCHAR(2) NOT NULL,
    "currency_code" VARCHAR(32),
    "currency_digits" INTEGER,
    "version" INTEGER NOT NULL DEFAULT 0,
    "completed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Cart_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CartItem" (
    "id" UUID NOT NULL,
    "cart_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "product_variant_id" UUID NOT NULL,
    "quantity" INTEGER NOT NULL,
    "product_title" TEXT NOT NULL,
    "variant_title" TEXT NOT NULL,
    "thumbnail" TEXT,
    "sku" TEXT,
    "shipping_profile_id" UUID,
    "unit_price_value" BIGINT,
    "unit_price_decimals" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CartItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CartShippingMethod" (
    "id" UUID NOT NULL,
    "cart_id" UUID NOT NULL,
    "shipping_option_id" UUID NOT NULL,
    "shipping_profile_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "amount_value" BIGINT,
    "amount_decimals" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CartShippingMethod_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CartAddress" (
    "id" UUID NOT NULL,
    "cart_id" UUID NOT NULL,
    "type" "CartAddressType" NOT NULL,
    "first_name" VARCHAR(128) NOT NULL,
    "last_name" VARCHAR(128) NOT NULL,
    "company" VARCHAR(128),
    "address_1" VARCHAR(255) NOT NULL,
    "address_2" VARCHAR(255),
    "postal_code" VARCHAR(16),
    "city" VARCHAR(128) NOT NULL,
    "province_code" VARCHAR(3),
    "country_code" VARCHAR(2) NOT NULL,
    "phone" VARCHAR(32),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CartAddress_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Cart_store_id_idx" ON "Cart"("store_id");

-- CreateIndex
CREATE INDEX "Cart_user_id_created_at_id_idx" ON "Cart"("user_id", "created_at", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Cart_store_id_user_id_open_key" ON "Cart"("store_id", "user_id") WHERE (completed_at IS NULL);

-- CreateIndex
CREATE UNIQUE INDEX "CartItem_cart_id_product_variant_id_key" ON "CartItem"("cart_id", "product_variant_id");

-- CreateIndex
CREATE UNIQUE INDEX "CartShippingMethod_cart_id_shipping_profile_id_key" ON "CartShippingMethod"("cart_id", "shipping_profile_id");

-- CreateIndex
CREATE UNIQUE INDEX "CartAddress_cart_id_type_key" ON "CartAddress"("cart_id", "type");

-- AddForeignKey
ALTER TABLE "Cart" ADD CONSTRAINT "Cart_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "StoreEntityRef"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cart" ADD CONSTRAINT "Cart_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "UserEntityRef"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CartItem" ADD CONSTRAINT "CartItem_cart_id_fkey" FOREIGN KEY ("cart_id") REFERENCES "Cart"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CartShippingMethod" ADD CONSTRAINT "CartShippingMethod_cart_id_fkey" FOREIGN KEY ("cart_id") REFERENCES "Cart"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CartAddress" ADD CONSTRAINT "CartAddress_cart_id_fkey" FOREIGN KEY ("cart_id") REFERENCES "Cart"("id") ON DELETE CASCADE ON UPDATE CASCADE;

