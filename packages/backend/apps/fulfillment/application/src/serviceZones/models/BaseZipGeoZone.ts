import { type BaseCityGeoZone } from './BaseCityGeoZone.js';
import { type GeoZoneType } from './GeoZoneType.js';

export interface BaseZipGeoZone<
  TType extends GeoZoneType,
> extends BaseCityGeoZone<TType> {
  zip: string;
}
