import { ISO_3166_1_ALPHA_2_CODES } from '../../domain/data/iso3166CountryCodes.js';
import { ISO_3166_2_CODES } from '../../domain/data/iso3166SubdivisionCodes.js';
import { GeoZoneType } from '../../domain/models/GeoZoneType.js';
import { type GeoZoneToCreate } from '../models/GeoZoneToCreate.js';

export function isValidGeoZoneCode(geoZone: GeoZoneToCreate): boolean {
  if (!ISO_3166_1_ALPHA_2_CODES.has(geoZone.country_code)) {
    return false;
  }

  return (
    geoZone.type === GeoZoneType.country ||
    ISO_3166_2_CODES.has(`${geoZone.country_code}-${geoZone.province_code}`)
  );
}
