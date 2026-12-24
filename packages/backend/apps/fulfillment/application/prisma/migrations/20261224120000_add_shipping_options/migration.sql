-- CreateTable
CREATE TABLE "ShippingOption" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "price_set_id" UUID NOT NULL,
    "service_zone_id" UUID NOT NULL,
    "shipping_profile_id" UUID NOT NULL,
    "store_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ShippingOption_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ShippingOption_price_set_id_key" ON "ShippingOption"("price_set_id");

-- CreateIndex
CREATE INDEX "ShippingOption_shipping_profile_id_name_id_idx" ON "ShippingOption"("shipping_profile_id", "name", "id");

-- CreateIndex
CREATE INDEX "ShippingOption_service_zone_id_idx" ON "ShippingOption"("service_zone_id");

-- CreateIndex
CREATE INDEX "ShippingOption_store_id_idx" ON "ShippingOption"("store_id");

-- AddForeignKey
ALTER TABLE "ShippingOption" ADD CONSTRAINT "ShippingOption_service_zone_id_fkey" FOREIGN KEY ("service_zone_id") REFERENCES "ServiceZone"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShippingOption" ADD CONSTRAINT "ShippingOption_shipping_profile_id_fkey" FOREIGN KEY ("shipping_profile_id") REFERENCES "ShippingProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShippingOption" ADD CONSTRAINT "ShippingOption_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "StoreEntityRef"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
