-- DropIndex
DROP INDEX "GeoZone_service_zone_id_idx";

-- CreateIndex
CREATE INDEX "GeoZone_service_zone_id_created_at_id_idx" ON "GeoZone"("service_zone_id", "created_at", "id");
