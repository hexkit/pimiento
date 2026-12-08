import { type CityGeoZoneToCreate } from './CityGeoZoneToCreate.js';
import { type CountryGeoZoneToCreate } from './CountryGeoZoneToCreate.js';
import { type ProvinceGeoCodeToCreate } from './ProvinceGeoCodeToCreate.js';
import { type ZipGeoZoneToCreate } from './ZipGeoZoneToCreate.js';

export type GeoZoneToCreate =
  | CountryGeoZoneToCreate
  | ProvinceGeoCodeToCreate
  | CityGeoZoneToCreate
  | ZipGeoZoneToCreate;
