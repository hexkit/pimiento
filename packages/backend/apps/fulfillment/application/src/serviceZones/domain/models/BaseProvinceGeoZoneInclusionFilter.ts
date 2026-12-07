import { type BaseCountryGeoZoneInclusionFilter } from './BaseCountryGeoZoneInclusionFilter.js';
import { type GeoZoneType } from './GeoZoneType.js';

export interface BaseProvinceGeoZoneInclusionFilter<
  TType extends GeoZoneType,
> extends BaseCountryGeoZoneInclusionFilter<TType> {
  province_code: string;
}
