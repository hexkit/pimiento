-- DropForeignKey
ALTER TABLE "GeoZone" DROP CONSTRAINT "GeoZone_service_zone_id_fkey";

-- AlterTable
ALTER TABLE "ServiceZone" ADD COLUMN     "fulfillment_set_id" UUID NOT NULL;

-- CreateTable
CREATE TABLE "FulfillmentSet" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "store_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FulfillmentSet_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "FulfillmentSet_store_id_idx" ON "FulfillmentSet"("store_id");

-- CreateIndex
CREATE INDEX "ServiceZone_fulfillment_set_id_idx" ON "ServiceZone"("fulfillment_set_id");

-- AddForeignKey
ALTER TABLE "FulfillmentSet" ADD CONSTRAINT "FulfillmentSet_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "StoreEntityRef"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ServiceZone" ADD CONSTRAINT "ServiceZone_fulfillment_set_id_fkey" FOREIGN KEY ("fulfillment_set_id") REFERENCES "FulfillmentSet"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GeoZone" ADD CONSTRAINT "GeoZone_service_zone_id_fkey" FOREIGN KEY ("service_zone_id") REFERENCES "ServiceZone"("id") ON DELETE CASCADE ON UPDATE CASCADE;
