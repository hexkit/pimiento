import { type GeoZoneType } from '../../domain/models/GeoZoneType.js';

export interface CountryGeoZoneToCreate {
  country_code: string;
  type: GeoZoneType.country;
}
