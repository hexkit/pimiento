-- Postal codes are compared without spaces and hyphens, and in upper case. The
-- database builds the compared text, so a zip is never stored without it. The
-- characters are the ones that JavaScript takes as spaces.
ALTER TABLE "GeoZone" ADD COLUMN "normalized_zip" TEXT GENERATED ALWAYS AS (
  upper(regexp_replace("zip", '[\t\n\v\f\r \u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff-]', '', 'g'))
) STORED;

-- Cities are compared without the spaces around them, so none is stored with them.
UPDATE "GeoZone"
SET "city" = regexp_replace("city", '^[\t\n\v\f\r \u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]+|[\t\n\v\f\r \u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]+$', '', 'g')
WHERE "city" ~ '^[\t\n\v\f\r \u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]|[\t\n\v\f\r \u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]$';

ALTER TABLE "GeoZone" ADD CONSTRAINT "GeoZone_city_trimmed_check" CHECK (
  "city" !~ '^[\t\n\v\f\r \u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]|[\t\n\v\f\r \u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]$'
);
