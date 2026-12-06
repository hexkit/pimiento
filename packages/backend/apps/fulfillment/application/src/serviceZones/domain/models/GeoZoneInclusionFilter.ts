import { type CityGeoZoneInclusionFilter } from './CityGeoZoneInclusionFilter.js';
import { type CountryGeoZoneInclusionFilter } from './CountryGeoZoneInclusionFilter.js';
import { type ProvinceGeoCodeInclusionFilter } from './ProvinceGeoCodeInclusionFilter.js';
import { type ZipGeoZoneInclusionFilter } from './ZipGeoZoneInclusionFilter.js';

export type GeoZoneInclusionFilter =
  | CountryGeoZoneInclusionFilter
  | ProvinceGeoCodeInclusionFilter
  | CityGeoZoneInclusionFilter
  | ZipGeoZoneInclusionFilter;
