-- CreateTable
CREATE TABLE "PriceSet" (
    "id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PriceSet_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Price" (
    "id" UUID NOT NULL,
    "currency_code" VARCHAR(32) NOT NULL,
    "value" BIGINT NOT NULL,
    "decimals" INTEGER NOT NULL,
    "price_set_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Price_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Price_currency_code_idx" ON "Price"("currency_code");

-- CreateIndex
CREATE INDEX "Price_price_set_id_idx" ON "Price"("price_set_id");

-- AddForeignKey
ALTER TABLE "Price" ADD CONSTRAINT "Price_currency_code_fkey" FOREIGN KEY ("currency_code") REFERENCES "Currency"("code") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Price" ADD CONSTRAINT "Price_price_set_id_fkey" FOREIGN KEY ("price_set_id") REFERENCES "PriceSet"("id") ON DELETE CASCADE ON UPDATE CASCADE;
