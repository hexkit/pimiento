-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "TaxZoneAreaEffect" AS ENUM ('include', 'exclude');

-- CreateEnum
CREATE TYPE "TaxZonePostalCodeType" AS ENUM ('exact', 'prefix', 'range');

-- CreateEnum
CREATE TYPE "TaxRequirementScope" AS ENUM ('line', 'order');

-- CreateEnum
CREATE TYPE "TaxRequirementActor" AS ENUM ('buyer', 'store', 'authority');

-- CreateEnum
CREATE TYPE "TaxPlace" AS ENUM ('origin', 'destination', 'buyer', 'seller');

-- CreateEnum
CREATE TYPE "TaxScope" AS ENUM ('line', 'order');

-- CreateEnum
CREATE TYPE "TaxEffect" AS ENUM ('charge', 'withhold', 'report');

-- CreateEnum
CREATE TYPE "TaxRoundingLevel" AS ENUM ('line', 'order');

-- CreateEnum
CREATE TYPE "TaxRoundingMode" AS ENUM ('half_up', 'half_even', 'down', 'up');

-- CreateEnum
CREATE TYPE "TaxRelationKind" AS ENUM ('base_includes', 'base_is', 'credits', 'replaces');

-- CreateTable
CREATE TABLE "StoreEntityRef" (
    "id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StoreEntityRef_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StoreEntityRefTombstone" (
    "id" UUID NOT NULL,
    "deleted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StoreEntityRefTombstone_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TaxClass" (
    "id" UUID NOT NULL,
    "store_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TaxClass_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TaxZone" (
    "id" UUID NOT NULL,
    "store_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TaxZone_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TaxZoneArea" (
    "tax_zone_id" UUID NOT NULL,
    "store_id" UUID NOT NULL,
    "position" INTEGER NOT NULL,
    "effect" "TaxZoneAreaEffect" NOT NULL,
    "country_code" VARCHAR(2) NOT NULL,
    "province_code" TEXT,
    "city" TEXT,
    "postal_code_type" "TaxZonePostalCodeType",
    "postal_code" TEXT,
    "postal_code_to" TEXT,

    CONSTRAINT "TaxZoneArea_pkey" PRIMARY KEY ("tax_zone_id","position")
);

-- CreateTable
CREATE TABLE "TaxRequirement" (
    "id" UUID NOT NULL,
    "store_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "scope" "TaxRequirementScope" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TaxRequirement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TaxRequirementStep" (
    "tax_requirement_id" UUID NOT NULL,
    "store_id" UUID NOT NULL,
    "position" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "instructions" TEXT,
    "actor" "TaxRequirementActor" NOT NULL,

    CONSTRAINT "TaxRequirementStep_pkey" PRIMARY KEY ("tax_requirement_id","position")
);

-- CreateTable
CREATE TABLE "Tax" (
    "id" UUID NOT NULL,
    "store_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "tax_zone_id" UUID NOT NULL,
    "place" "TaxPlace" NOT NULL,
    "scope" "TaxScope" NOT NULL,
    "effect" "TaxEffect" NOT NULL,
    "is_never_included" BOOLEAN NOT NULL,
    "rounding_level" "TaxRoundingLevel" NOT NULL,
    "rounding_mode" "TaxRoundingMode" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Tax_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TaxRelation" (
    "tax_id" UUID NOT NULL,
    "store_id" UUID NOT NULL,
    "position" INTEGER NOT NULL,
    "kind" "TaxRelationKind" NOT NULL,
    "related_tax_id" UUID NOT NULL,
    "conditions" JSONB NOT NULL,

    CONSTRAINT "TaxRelation_pkey" PRIMARY KEY ("tax_id","position")
);

-- CreateTable
CREATE TABLE "TaxRelationTaxZone" (
    "tax_id" UUID NOT NULL,
    "tax_zone_id" UUID NOT NULL,
    "store_id" UUID NOT NULL,

    CONSTRAINT "TaxRelationTaxZone_pkey" PRIMARY KEY ("tax_id","tax_zone_id")
);

-- CreateTable
CREATE TABLE "TaxRule" (
    "id" UUID NOT NULL,
    "store_id" UUID NOT NULL,
    "tax_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "rank" BIGINT NOT NULL,
    "valid_from" VARCHAR(10),
    "valid_to" VARCHAR(10),
    "conditions" JSONB NOT NULL,
    "treatment" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TaxRule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TaxRuleTaxClass" (
    "tax_rule_id" UUID NOT NULL,
    "tax_class_id" UUID NOT NULL,
    "store_id" UUID NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "TaxRuleTaxClass_pkey" PRIMARY KEY ("tax_rule_id","tax_class_id")
);

-- CreateTable
CREATE TABLE "TaxRuleTaxRequirement" (
    "tax_rule_id" UUID NOT NULL,
    "tax_requirement_id" UUID NOT NULL,
    "store_id" UUID NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "TaxRuleTaxRequirement_pkey" PRIMARY KEY ("tax_rule_id","tax_requirement_id")
);

-- CreateTable
CREATE TABLE "TaxRuleTaxZone" (
    "tax_rule_id" UUID NOT NULL,
    "tax_zone_id" UUID NOT NULL,
    "store_id" UUID NOT NULL,

    CONSTRAINT "TaxRuleTaxZone_pkey" PRIMARY KEY ("tax_rule_id","tax_zone_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TaxClass_id_store_id_key" ON "TaxClass"("id", "store_id");

-- CreateIndex
CREATE UNIQUE INDEX "TaxClass_store_id_name_key" ON "TaxClass"("store_id", "name");

-- CreateIndex
CREATE INDEX "TaxZone_store_id_name_id_idx" ON "TaxZone"("store_id", "name", "id");

-- CreateIndex
CREATE UNIQUE INDEX "TaxZone_id_store_id_key" ON "TaxZone"("id", "store_id");

-- CreateIndex
CREATE INDEX "TaxZoneArea_store_id_idx" ON "TaxZoneArea"("store_id");

-- CreateIndex
CREATE INDEX "TaxRequirement_store_id_name_id_idx" ON "TaxRequirement"("store_id", "name", "id");

-- CreateIndex
CREATE UNIQUE INDEX "TaxRequirement_id_store_id_key" ON "TaxRequirement"("id", "store_id");

-- CreateIndex
CREATE INDEX "TaxRequirementStep_store_id_idx" ON "TaxRequirementStep"("store_id");

-- CreateIndex
CREATE INDEX "Tax_store_id_name_id_idx" ON "Tax"("store_id", "name", "id");

-- CreateIndex
CREATE INDEX "Tax_tax_zone_id_idx" ON "Tax"("tax_zone_id");

-- CreateIndex
CREATE UNIQUE INDEX "Tax_id_store_id_key" ON "Tax"("id", "store_id");

-- CreateIndex
CREATE INDEX "TaxRelation_related_tax_id_idx" ON "TaxRelation"("related_tax_id");

-- CreateIndex
CREATE INDEX "TaxRelation_store_id_idx" ON "TaxRelation"("store_id");

-- CreateIndex
CREATE INDEX "TaxRelationTaxZone_tax_zone_id_idx" ON "TaxRelationTaxZone"("tax_zone_id");

-- CreateIndex
CREATE INDEX "TaxRelationTaxZone_store_id_idx" ON "TaxRelationTaxZone"("store_id");

-- CreateIndex
CREATE INDEX "TaxRule_store_id_idx" ON "TaxRule"("store_id");

-- CreateIndex
CREATE UNIQUE INDEX "TaxRule_id_store_id_key" ON "TaxRule"("id", "store_id");

-- CreateIndex
CREATE UNIQUE INDEX "TaxRule_tax_id_rank_key" ON "TaxRule"("tax_id", "rank");

-- CreateIndex
CREATE INDEX "TaxRuleTaxClass_tax_class_id_idx" ON "TaxRuleTaxClass"("tax_class_id");

-- CreateIndex
CREATE INDEX "TaxRuleTaxClass_store_id_idx" ON "TaxRuleTaxClass"("store_id");

-- CreateIndex
CREATE INDEX "TaxRuleTaxRequirement_tax_requirement_id_idx" ON "TaxRuleTaxRequirement"("tax_requirement_id");

-- CreateIndex
CREATE INDEX "TaxRuleTaxRequirement_store_id_idx" ON "TaxRuleTaxRequirement"("store_id");

-- CreateIndex
CREATE INDEX "TaxRuleTaxZone_tax_zone_id_idx" ON "TaxRuleTaxZone"("tax_zone_id");

-- CreateIndex
CREATE INDEX "TaxRuleTaxZone_store_id_idx" ON "TaxRuleTaxZone"("store_id");

-- AddForeignKey
ALTER TABLE "TaxClass" ADD CONSTRAINT "TaxClass_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "StoreEntityRef"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TaxZone" ADD CONSTRAINT "TaxZone_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "StoreEntityRef"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TaxZoneArea" ADD CONSTRAINT "TaxZoneArea_tax_zone_id_store_id_fkey" FOREIGN KEY ("tax_zone_id", "store_id") REFERENCES "TaxZone"("id", "store_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TaxZoneArea" ADD CONSTRAINT "TaxZoneArea_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "StoreEntityRef"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TaxRequirement" ADD CONSTRAINT "TaxRequirement_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "StoreEntityRef"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TaxRequirementStep" ADD CONSTRAINT "TaxRequirementStep_tax_requirement_id_store_id_fkey" FOREIGN KEY ("tax_requirement_id", "store_id") REFERENCES "TaxRequirement"("id", "store_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TaxRequirementStep" ADD CONSTRAINT "TaxRequirementStep_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "StoreEntityRef"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tax" ADD CONSTRAINT "Tax_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "StoreEntityRef"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tax" ADD CONSTRAINT "Tax_tax_zone_id_store_id_fkey" FOREIGN KEY ("tax_zone_id", "store_id") REFERENCES "TaxZone"("id", "store_id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TaxRelation" ADD CONSTRAINT "TaxRelation_tax_id_store_id_fkey" FOREIGN KEY ("tax_id", "store_id") REFERENCES "Tax"("id", "store_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TaxRelation" ADD CONSTRAINT "TaxRelation_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "StoreEntityRef"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TaxRelation" ADD CONSTRAINT "TaxRelation_related_tax_id_store_id_fkey" FOREIGN KEY ("related_tax_id", "store_id") REFERENCES "Tax"("id", "store_id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TaxRelationTaxZone" ADD CONSTRAINT "TaxRelationTaxZone_tax_id_store_id_fkey" FOREIGN KEY ("tax_id", "store_id") REFERENCES "Tax"("id", "store_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TaxRelationTaxZone" ADD CONSTRAINT "TaxRelationTaxZone_tax_zone_id_store_id_fkey" FOREIGN KEY ("tax_zone_id", "store_id") REFERENCES "TaxZone"("id", "store_id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TaxRelationTaxZone" ADD CONSTRAINT "TaxRelationTaxZone_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "StoreEntityRef"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TaxRule" ADD CONSTRAINT "TaxRule_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "StoreEntityRef"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TaxRule" ADD CONSTRAINT "TaxRule_tax_id_store_id_fkey" FOREIGN KEY ("tax_id", "store_id") REFERENCES "Tax"("id", "store_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TaxRuleTaxClass" ADD CONSTRAINT "TaxRuleTaxClass_tax_rule_id_store_id_fkey" FOREIGN KEY ("tax_rule_id", "store_id") REFERENCES "TaxRule"("id", "store_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TaxRuleTaxClass" ADD CONSTRAINT "TaxRuleTaxClass_tax_class_id_store_id_fkey" FOREIGN KEY ("tax_class_id", "store_id") REFERENCES "TaxClass"("id", "store_id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TaxRuleTaxClass" ADD CONSTRAINT "TaxRuleTaxClass_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "StoreEntityRef"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TaxRuleTaxRequirement" ADD CONSTRAINT "TaxRuleTaxRequirement_tax_rule_id_store_id_fkey" FOREIGN KEY ("tax_rule_id", "store_id") REFERENCES "TaxRule"("id", "store_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TaxRuleTaxRequirement" ADD CONSTRAINT "TaxRuleTaxRequirement_tax_requirement_id_store_id_fkey" FOREIGN KEY ("tax_requirement_id", "store_id") REFERENCES "TaxRequirement"("id", "store_id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TaxRuleTaxRequirement" ADD CONSTRAINT "TaxRuleTaxRequirement_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "StoreEntityRef"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TaxRuleTaxZone" ADD CONSTRAINT "TaxRuleTaxZone_tax_rule_id_store_id_fkey" FOREIGN KEY ("tax_rule_id", "store_id") REFERENCES "TaxRule"("id", "store_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TaxRuleTaxZone" ADD CONSTRAINT "TaxRuleTaxZone_tax_zone_id_store_id_fkey" FOREIGN KEY ("tax_zone_id", "store_id") REFERENCES "TaxZone"("id", "store_id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TaxRuleTaxZone" ADD CONSTRAINT "TaxRuleTaxZone_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "StoreEntityRef"("id") ON DELETE CASCADE ON UPDATE CASCADE;

