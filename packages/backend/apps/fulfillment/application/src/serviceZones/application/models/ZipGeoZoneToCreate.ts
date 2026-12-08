import { type GeoZoneType } from '../../domain/models/GeoZoneType.js';

export interface ZipGeoZoneToCreate {
  city: string;
  country_code: string;
  province_code: string;
  type: GeoZoneType.zip;
  zip: string;
}
