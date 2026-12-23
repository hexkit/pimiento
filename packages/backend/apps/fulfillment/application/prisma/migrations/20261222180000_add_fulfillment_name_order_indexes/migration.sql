-- DropIndex
DROP INDEX "FulfillmentSet_store_id_idx";

-- DropIndex
DROP INDEX "ServiceZone_fulfillment_set_id_idx";

-- CreateIndex
CREATE INDEX "FulfillmentSet_store_id_name_id_idx" ON "FulfillmentSet"("store_id", "name", "id");

-- CreateIndex
CREATE INDEX "ServiceZone_fulfillment_set_id_name_id_idx" ON "ServiceZone"("fulfillment_set_id", "name", "id");
