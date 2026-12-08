import { type GeoZoneType } from '../../domain/models/GeoZoneType.js';

export interface CityGeoZoneToCreate {
  city: string;
  country_code: string;
  province_code: string;
  type: GeoZoneType.city;
}
