-- AlterTable
ALTER TABLE "FulfillmentSet" ADD COLUMN     "stock_location_id" UUID;

-- CreateTable
CREATE TABLE "StockLocation" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "store_id" UUID NOT NULL,
    "company" TEXT,
    "address_1" TEXT NOT NULL,
    "address_2" TEXT,
    "postal_code" TEXT,
    "city" TEXT,
    "province_code" TEXT,
    "country_code" VARCHAR(2) NOT NULL,
    "phone" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StockLocation_pkey" PRIMARY KEY ("id")
);

-- One stock location for each store that already has fulfillment sets. Nobody
-- knows its address, so it gets ZZ, which ISO 3166-1 never assigns to a country,
-- until a manager of the store writes the real one.
INSERT INTO "StockLocation" ("id", "name", "store_id", "address_1", "country_code", "updated_at")
SELECT gen_random_uuid(), 'Unknown location', "stores"."store_id", 'Unknown address', 'ZZ', CURRENT_TIMESTAMP
FROM (SELECT DISTINCT "store_id" FROM "FulfillmentSet") AS "stores";

UPDATE "FulfillmentSet"
SET "stock_location_id" = "StockLocation"."id"
FROM "StockLocation"
WHERE "StockLocation"."store_id" = "FulfillmentSet"."store_id";

-- AlterTable
ALTER TABLE "FulfillmentSet" ALTER COLUMN "stock_location_id" SET NOT NULL;

-- CreateIndex
CREATE INDEX "StockLocation_store_id_name_id_idx" ON "StockLocation"("store_id", "name", "id");

-- CreateIndex
CREATE INDEX "StockLocation_store_id_name_trgm_idx" ON "StockLocation" USING GIN ("store_id" uuid_ops, "name" gin_trgm_ops);

-- CreateIndex
CREATE UNIQUE INDEX "StockLocation_id_store_id_key" ON "StockLocation"("id", "store_id");

-- CreateIndex
CREATE INDEX "FulfillmentSet_stock_location_id_store_id_idx" ON "FulfillmentSet"("stock_location_id", "store_id");

-- AddForeignKey
ALTER TABLE "FulfillmentSet" ADD CONSTRAINT "FulfillmentSet_stock_location_id_store_id_fkey" FOREIGN KEY ("stock_location_id", "store_id") REFERENCES "StockLocation"("id", "store_id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StockLocation" ADD CONSTRAINT "StockLocation_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "StoreEntityRef"("id") ON DELETE CASCADE ON UPDATE CASCADE;

