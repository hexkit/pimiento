-- CreateIndex
CREATE INDEX "TaxZone_store_id_name_trgm_idx" ON "TaxZone" USING GIN ("store_id" uuid_ops, "name" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "TaxRequirement_store_id_name_trgm_idx" ON "TaxRequirement" USING GIN ("store_id" uuid_ops, "name" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "Tax_store_id_name_trgm_idx" ON "Tax" USING GIN ("store_id" uuid_ops, "name" gin_trgm_ops);
