import { type CityGeoZone } from './CityGeoZone.js';
import { type CountryGeoZone } from './CountryGeoZone.js';
import { type ProvinceGeoCode } from './ProvinceGeoCode.js';
import { type ZipGeoZone } from './ZipGeoZone.js';

export type GeoZone =
  | CountryGeoZone
  | ProvinceGeoCode
  | CityGeoZone
  | ZipGeoZone;
