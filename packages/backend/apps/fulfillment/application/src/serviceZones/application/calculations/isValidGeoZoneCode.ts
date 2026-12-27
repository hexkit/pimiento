import {
  isIso3166CountryCode,
  isIso3166SubdivisionCode,
} from '@pimiento/backend-iso-3166';

import { GeoZoneType } from '../../domain/models/GeoZoneType.js';
import { type GeoZoneToCreate } from '../models/GeoZoneToCreate.js';

export function isValidGeoZoneCode(geoZone: GeoZoneToCreate): boolean {
  if (!isIso3166CountryCode(geoZone.country_code)) {
    return false;
  }

  return (
    geoZone.type === GeoZoneType.country ||
    isIso3166SubdivisionCode(geoZone.country_code, geoZone.province_code)
  );
}
