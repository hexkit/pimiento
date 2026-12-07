import { type GeoZoneType } from './GeoZoneType.js';

export interface BaseCountryGeoZoneInclusionFilter<TType extends GeoZoneType> {
  country_code: string;
  type: TType;
}
