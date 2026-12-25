-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateExtension
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- CreateExtension
CREATE EXTENSION IF NOT EXISTS btree_gin;

-- CreateEnum
CREATE TYPE "ProductStatus" AS ENUM ('draft', 'proposed', 'published', 'rejected');

-- CreateTable
CREATE TABLE "Product" (
    "id" UUID NOT NULL,
    "store_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "handle" TEXT NOT NULL,
    "subtitle" TEXT,
    "description" TEXT,
    "status" "ProductStatus" NOT NULL DEFAULT 'draft',
    "thumbnail" TEXT,
    "origin_country" VARCHAR(2),
    "hs_code" TEXT,
    "mid_code" TEXT,
    "material" TEXT,
    "weight" DOUBLE PRECISION,
    "length" DOUBLE PRECISION,
    "height" DOUBLE PRECISION,
    "width" DOUBLE PRECISION,
    "type_id" UUID,
    "shipping_profile_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductVariant" (
    "id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "store_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "sku" TEXT,
    "barcode" TEXT,
    "ean" TEXT,
    "upc" TEXT,
    "thumbnail" TEXT,
    "origin_country" VARCHAR(2),
    "hs_code" TEXT,
    "mid_code" TEXT,
    "material" TEXT,
    "weight" DOUBLE PRECISION,
    "length" DOUBLE PRECISION,
    "height" DOUBLE PRECISION,
    "width" DOUBLE PRECISION,
    "rank" INTEGER NOT NULL DEFAULT 0,
    "price_set_id" UUID NOT NULL,
    "options_key" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductVariant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductImage" (
    "id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "url" TEXT NOT NULL,
    "rank" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductImage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductVariantImage" (
    "variant_id" UUID NOT NULL,
    "image_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,

    CONSTRAINT "ProductVariantImage_pkey" PRIMARY KEY ("variant_id","image_id")
);

-- CreateTable
CREATE TABLE "ProductOption" (
    "id" UUID NOT NULL,
    "store_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "is_exclusive" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductOption_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductOptionValue" (
    "id" UUID NOT NULL,
    "option_id" UUID NOT NULL,
    "value" TEXT NOT NULL,
    "rank" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductOptionValue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductProductOption" (
    "product_id" UUID NOT NULL,
    "option_id" UUID NOT NULL,
    "rank" INTEGER NOT NULL,

    CONSTRAINT "ProductProductOption_pkey" PRIMARY KEY ("product_id","option_id")
);

-- CreateTable
CREATE TABLE "ProductProductOptionValue" (
    "product_id" UUID NOT NULL,
    "option_id" UUID NOT NULL,
    "option_value_id" UUID NOT NULL,

    CONSTRAINT "ProductProductOptionValue_pkey" PRIMARY KEY ("product_id","option_id","option_value_id")
);

-- CreateTable
CREATE TABLE "ProductVariantOptionValue" (
    "variant_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "option_id" UUID NOT NULL,
    "option_value_id" UUID NOT NULL,

    CONSTRAINT "ProductVariantOptionValue_pkey" PRIMARY KEY ("variant_id","option_id")
);

-- CreateTable
CREATE TABLE "ProductCategory" (
    "id" UUID NOT NULL,
    "store_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "handle" TEXT NOT NULL,
    "mpath" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT false,
    "is_internal" BOOLEAN NOT NULL DEFAULT false,
    "rank" INTEGER NOT NULL DEFAULT 0,
    "parent_category_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductCategoryProduct" (
    "category_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,

    CONSTRAINT "ProductCategoryProduct_pkey" PRIMARY KEY ("product_id","category_id")
);

-- CreateTable
CREATE TABLE "ProductTag" (
    "id" UUID NOT NULL,
    "store_id" UUID NOT NULL,
    "value" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductTag_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductTagProduct" (
    "product_id" UUID NOT NULL,
    "tag_id" UUID NOT NULL,

    CONSTRAINT "ProductTagProduct_pkey" PRIMARY KEY ("product_id","tag_id")
);

-- CreateTable
CREATE TABLE "ProductType" (
    "id" UUID NOT NULL,
    "store_id" UUID NOT NULL,
    "value" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductType_pkey" PRIMARY KEY ("id")
);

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
CREATE TABLE "ShippingProfileEntityRef" (
    "id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ShippingProfileEntityRef_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShippingProfileEntityRefTombstone" (
    "id" UUID NOT NULL,
    "deleted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ShippingProfileEntityRefTombstone_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Product_shipping_profile_id_idx" ON "Product"("shipping_profile_id");

-- CreateIndex
CREATE INDEX "Product_store_id_title_id_idx" ON "Product"("store_id", "title", "id");

-- CreateIndex
CREATE INDEX "Product_store_id_title_trgm_idx" ON "Product" USING GIN ("store_id" uuid_ops, "title" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "Product_type_id_idx" ON "Product"("type_id");

-- CreateIndex
CREATE UNIQUE INDEX "Product_store_id_handle_key" ON "Product"("store_id", "handle");

-- CreateIndex
CREATE UNIQUE INDEX "ProductVariant_price_set_id_key" ON "ProductVariant"("price_set_id");

-- CreateIndex
CREATE INDEX "ProductVariant_product_id_rank_title_id_idx" ON "ProductVariant"("product_id", "rank", "title", "id");

-- CreateIndex
CREATE UNIQUE INDEX "ProductVariant_id_product_id_key" ON "ProductVariant"("id", "product_id");

-- CreateIndex
CREATE UNIQUE INDEX "ProductVariant_product_id_options_key_key" ON "ProductVariant"("product_id", "options_key");

-- CreateIndex
CREATE UNIQUE INDEX "ProductVariant_store_id_sku_key" ON "ProductVariant"("store_id", "sku");

-- CreateIndex
CREATE UNIQUE INDEX "ProductVariant_store_id_barcode_key" ON "ProductVariant"("store_id", "barcode");

-- CreateIndex
CREATE UNIQUE INDEX "ProductVariant_store_id_ean_key" ON "ProductVariant"("store_id", "ean");

-- CreateIndex
CREATE UNIQUE INDEX "ProductVariant_store_id_upc_key" ON "ProductVariant"("store_id", "upc");

-- CreateIndex
CREATE UNIQUE INDEX "ProductImage_id_product_id_key" ON "ProductImage"("id", "product_id");

-- CreateIndex
CREATE UNIQUE INDEX "ProductImage_product_id_url_key" ON "ProductImage"("product_id", "url");

-- CreateIndex
CREATE INDEX "ProductVariantImage_image_id_idx" ON "ProductVariantImage"("image_id");

-- CreateIndex
CREATE INDEX "ProductOption_store_id_title_id_idx" ON "ProductOption"("store_id", "title", "id");

-- CreateIndex
CREATE INDEX "ProductOption_store_id_title_trgm_idx" ON "ProductOption" USING GIN ("store_id" uuid_ops, "title" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "ProductOptionValue_option_id_rank_idx" ON "ProductOptionValue"("option_id", "rank");

-- CreateIndex
CREATE UNIQUE INDEX "ProductOptionValue_id_option_id_key" ON "ProductOptionValue"("id", "option_id");

-- CreateIndex
CREATE INDEX "ProductProductOption_option_id_idx" ON "ProductProductOption"("option_id");

-- CreateIndex
CREATE INDEX "ProductProductOptionValue_option_value_id_idx" ON "ProductProductOptionValue"("option_value_id");

-- CreateIndex
CREATE INDEX "ProductVariantOptionValue_product_id_option_id_option_value_idx" ON "ProductVariantOptionValue"("product_id", "option_id", "option_value_id");

-- CreateIndex
CREATE INDEX "ProductCategory_parent_category_id_idx" ON "ProductCategory"("parent_category_id");

-- CreateIndex
CREATE INDEX "ProductCategory_store_id_rank_name_id_idx" ON "ProductCategory"("store_id", "rank", "name", "id");

-- CreateIndex
CREATE INDEX "ProductCategory_store_id_name_trgm_idx" ON "ProductCategory" USING GIN ("store_id" uuid_ops, "name" gin_trgm_ops);

-- CreateIndex
CREATE UNIQUE INDEX "ProductCategory_store_id_handle_key" ON "ProductCategory"("store_id", "handle");

-- CreateIndex
CREATE INDEX "ProductCategoryProduct_category_id_idx" ON "ProductCategoryProduct"("category_id");

-- CreateIndex
CREATE INDEX "ProductTag_store_id_value_trgm_idx" ON "ProductTag" USING GIN ("store_id" uuid_ops, "value" gin_trgm_ops);

-- CreateIndex
CREATE UNIQUE INDEX "ProductTag_store_id_value_key" ON "ProductTag"("store_id", "value");

-- CreateIndex
CREATE INDEX "ProductTagProduct_tag_id_idx" ON "ProductTagProduct"("tag_id");

-- CreateIndex
CREATE INDEX "ProductType_store_id_value_trgm_idx" ON "ProductType" USING GIN ("store_id" uuid_ops, "value" gin_trgm_ops);

-- CreateIndex
CREATE UNIQUE INDEX "ProductType_store_id_value_key" ON "ProductType"("store_id", "value");

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "StoreEntityRef"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_type_id_fkey" FOREIGN KEY ("type_id") REFERENCES "ProductType"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_shipping_profile_id_fkey" FOREIGN KEY ("shipping_profile_id") REFERENCES "ShippingProfileEntityRef"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductVariant" ADD CONSTRAINT "ProductVariant_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductImage" ADD CONSTRAINT "ProductImage_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductVariantImage" ADD CONSTRAINT "ProductVariantImage_variant_id_product_id_fkey" FOREIGN KEY ("variant_id", "product_id") REFERENCES "ProductVariant"("id", "product_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductVariantImage" ADD CONSTRAINT "ProductVariantImage_image_id_product_id_fkey" FOREIGN KEY ("image_id", "product_id") REFERENCES "ProductImage"("id", "product_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductOption" ADD CONSTRAINT "ProductOption_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "StoreEntityRef"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductOptionValue" ADD CONSTRAINT "ProductOptionValue_option_id_fkey" FOREIGN KEY ("option_id") REFERENCES "ProductOption"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductProductOption" ADD CONSTRAINT "ProductProductOption_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductProductOption" ADD CONSTRAINT "ProductProductOption_option_id_fkey" FOREIGN KEY ("option_id") REFERENCES "ProductOption"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductProductOptionValue" ADD CONSTRAINT "ProductProductOptionValue_product_id_option_id_fkey" FOREIGN KEY ("product_id", "option_id") REFERENCES "ProductProductOption"("product_id", "option_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductProductOptionValue" ADD CONSTRAINT "ProductProductOptionValue_option_value_id_option_id_fkey" FOREIGN KEY ("option_value_id", "option_id") REFERENCES "ProductOptionValue"("id", "option_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductVariantOptionValue" ADD CONSTRAINT "ProductVariantOptionValue_variant_id_product_id_fkey" FOREIGN KEY ("variant_id", "product_id") REFERENCES "ProductVariant"("id", "product_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductVariantOptionValue" ADD CONSTRAINT "ProductVariantOptionValue_product_id_option_id_option_valu_fkey" FOREIGN KEY ("product_id", "option_id", "option_value_id") REFERENCES "ProductProductOptionValue"("product_id", "option_id", "option_value_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductCategory" ADD CONSTRAINT "ProductCategory_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "StoreEntityRef"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductCategory" ADD CONSTRAINT "ProductCategory_parent_category_id_fkey" FOREIGN KEY ("parent_category_id") REFERENCES "ProductCategory"("id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductCategoryProduct" ADD CONSTRAINT "ProductCategoryProduct_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "ProductCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductCategoryProduct" ADD CONSTRAINT "ProductCategoryProduct_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductTag" ADD CONSTRAINT "ProductTag_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "StoreEntityRef"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductTagProduct" ADD CONSTRAINT "ProductTagProduct_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductTagProduct" ADD CONSTRAINT "ProductTagProduct_tag_id_fkey" FOREIGN KEY ("tag_id") REFERENCES "ProductTag"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductType" ADD CONSTRAINT "ProductType_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "StoreEntityRef"("id") ON DELETE CASCADE ON UPDATE CASCADE;
