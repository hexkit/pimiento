-- AlterTable
ALTER TABLE "ProductCategory" ADD COLUMN     "tax_class_id" UUID;

-- CreateTable
CREATE TABLE "TaxClassEntityRef" (
    "id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TaxClassEntityRef_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TaxClassEntityRefTombstone" (
    "id" UUID NOT NULL,
    "deleted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TaxClassEntityRefTombstone_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ProductCategory_tax_class_id_idx" ON "ProductCategory"("tax_class_id");

-- AddForeignKey
ALTER TABLE "ProductCategory" ADD CONSTRAINT "ProductCategory_tax_class_id_fkey" FOREIGN KEY ("tax_class_id") REFERENCES "TaxClassEntityRef"("id") ON DELETE SET NULL ON UPDATE CASCADE;

