import { type BaseProvinceGeoZone } from './BaseProvinceGeoZone.js';
import { type GeoZoneType } from './GeoZoneType.js';

export interface BaseCityGeoZone<
  TType extends GeoZoneType,
> extends BaseProvinceGeoZone<TType> {
  city: string;
}
