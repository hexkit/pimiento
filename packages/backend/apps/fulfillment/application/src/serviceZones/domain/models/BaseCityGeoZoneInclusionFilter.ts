import { type BaseProvinceGeoZoneInclusionFilter } from './BaseProvinceGeoZoneInclusionFilter.js';
import { type GeoZoneType } from './GeoZoneType.js';

export interface BaseCityGeoZoneInclusionFilter<
  TType extends GeoZoneType,
> extends BaseProvinceGeoZoneInclusionFilter<TType> {
  city: string;
}
