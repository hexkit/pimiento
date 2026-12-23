-- CreateTable
CREATE TABLE "ShippingProfile" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "store_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ShippingProfile_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ShippingProfile_store_id_name_id_idx" ON "ShippingProfile"("store_id", "name", "id");

-- CreateIndex
CREATE INDEX "ShippingProfile_store_id_name_trgm_idx" ON "ShippingProfile" USING GIN ("store_id" uuid_ops, "name" gin_trgm_ops);

-- AddForeignKey
ALTER TABLE "ShippingProfile" ADD CONSTRAINT "ShippingProfile_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "StoreEntityRef"("id") ON DELETE CASCADE ON UPDATE CASCADE;
