-- Addresses are compared without the spaces around a city or a postal code.
UPDATE "GeoZone"
SET "city" = btrim("city", E' \t\r\n'), "zip" = btrim("zip", E' \t\r\n')
WHERE "city" <> btrim("city", E' \t\r\n') OR "zip" <> btrim("zip", E' \t\r\n');
