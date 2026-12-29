-- CreateExtension
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- CreateExtension
CREATE EXTENSION IF NOT EXISTS btree_gin;

-- CreateIndex
CREATE INDEX "TaxClass_store_id_name_trgm_idx" ON "TaxClass" USING GIN ("store_id" uuid_ops, "name" gin_trgm_ops);
