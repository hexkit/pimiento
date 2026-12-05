import { type GeoZoneType } from './GeoZoneType.js';
import { type ServiceZone } from './ServiceZone.js';

export interface BaseCountryGeoZone<TType extends GeoZoneType> {
  country_code: string;
  id: string;
  serviceZone: ServiceZone;
  type: TType;
}
