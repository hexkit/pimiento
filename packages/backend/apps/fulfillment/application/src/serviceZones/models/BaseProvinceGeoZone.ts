import { type BaseCountryGeoZone } from './BaseCountryGeoZone.js';
import { type GeoZoneType } from './GeoZoneType.js';

export interface BaseProvinceGeoZone<
  TType extends GeoZoneType,
> extends BaseCountryGeoZone<TType> {
  province_code: string;
}
