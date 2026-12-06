-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "GeoZoneType" AS ENUM ('country', 'province', 'city', 'zip');

-- CreateTable
CREATE TABLE "ServiceZone" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ServiceZone_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GeoZone" (
    "id" UUID NOT NULL,
    "type" "GeoZoneType" NOT NULL,
    "country_code" TEXT NOT NULL,
    "province_code" TEXT,
    "city" TEXT,
    "zip" TEXT,
    "service_zone_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GeoZone_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "GeoZone_service_zone_id_idx" ON "GeoZone"("service_zone_id");

-- AddForeignKey
ALTER TABLE "GeoZone" ADD CONSTRAINT "GeoZone_service_zone_id_fkey" FOREIGN KEY ("service_zone_id") REFERENCES "ServiceZone"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
