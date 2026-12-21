-- CreateExtension
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- CreateIndex
CREATE INDEX "Store_name_trgm_idx" ON "Store" USING GIN ("name" gin_trgm_ops);
