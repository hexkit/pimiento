-- CreateExtension
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- CreateExtension
CREATE EXTENSION IF NOT EXISTS btree_gin;

-- CreateIndex
CREATE INDEX "FulfillmentSet_store_id_name_trgm_idx" ON "FulfillmentSet" USING GIN ("store_id" uuid_ops, "name" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "ServiceZone_fulfillment_set_id_name_trgm_idx" ON "ServiceZone" USING GIN ("fulfillment_set_id" uuid_ops, "name" gin_trgm_ops);
