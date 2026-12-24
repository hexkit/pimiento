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
CREATE TABLE "PriceRegion" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "currency_code" VARCHAR(32) NOT NULL,
    "store_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PriceRegion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PriceRegionCountry" (
    "id" UUID NOT NULL,
    "region_id" UUID NOT NULL,
    "store_id" UUID NOT NULL,
    "country_code" VARCHAR(2) NOT NULL,

    CONSTRAINT "PriceRegionCountry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PriceRegion_currency_code_idx" ON "PriceRegion"("currency_code");

-- CreateIndex
CREATE INDEX "PriceRegion_store_id_name_id_idx" ON "PriceRegion"("store_id", "name", "id");

-- CreateIndex
CREATE UNIQUE INDEX "PriceRegion_id_store_id_key" ON "PriceRegion"("id", "store_id");

-- CreateIndex
CREATE INDEX "PriceRegionCountry_region_id_country_code_idx" ON "PriceRegionCountry"("region_id", "country_code");

-- CreateIndex
CREATE UNIQUE INDEX "PriceRegionCountry_store_id_country_code_key" ON "PriceRegionCountry"("store_id", "country_code");

-- AddForeignKey
ALTER TABLE "PriceRegion" ADD CONSTRAINT "PriceRegion_currency_code_fkey" FOREIGN KEY ("currency_code") REFERENCES "Currency"("code") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PriceRegion" ADD CONSTRAINT "PriceRegion_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "StoreEntityRef"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PriceRegionCountry" ADD CONSTRAINT "PriceRegionCountry_region_id_store_id_fkey" FOREIGN KEY ("region_id", "store_id") REFERENCES "PriceRegion"("id", "store_id") ON DELETE CASCADE ON UPDATE CASCADE;

