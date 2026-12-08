import { type GeoZoneType } from '../../domain/models/GeoZoneType.js';

export interface ProvinceGeoCodeToCreate {
  country_code: string;
  province_code: string;
  type: GeoZoneType.province;
}
