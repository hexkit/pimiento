import { type BaseCityGeoZoneInclusionFilter } from './BaseCityGeoZoneInclusionFilter.js';
import { type GeoZoneType } from './GeoZoneType.js';

export interface BaseZipGeoZoneInclusionFilter<
  TType extends GeoZoneType,
> extends BaseCityGeoZoneInclusionFilter<TType> {
  zip: string;
}
