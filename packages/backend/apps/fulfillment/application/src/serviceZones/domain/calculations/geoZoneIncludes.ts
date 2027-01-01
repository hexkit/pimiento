import { listIso3166SubdivisionLineage } from '@pimiento/backend-iso-3166';

import { type CountryGeoZoneInclusionFilter } from '../models/CountryGeoZoneInclusionFilter.js';
import { type GeoZone } from '../models/GeoZone.js';
import { type GeoZoneInclusionFilter } from '../models/GeoZoneInclusionFilter.js';
import { GeoZoneType } from '../models/GeoZoneType.js';
import { normalizePostalCode } from './normalizePostalCode.js';

export function geoZoneIncludes(
  geoZone: GeoZone,
  filter: GeoZoneInclusionFilter,
): boolean {
  if (geoZone.country_code !== filter.country_code) {
    return false;
  }

  switch (geoZone.type) {
    case GeoZoneType.country:
      return true;
    case GeoZoneType.province:
      return provinceGeoZoneIncludes(geoZone.province_code, filter);
    case GeoZoneType.city:
      return cityGeoZoneIncludes(geoZone.province_code, geoZone.city, filter);
    case GeoZoneType.zip:
      return zipGeoZoneIncludes(
        geoZone.province_code,
        geoZone.city,
        geoZone.zip,
        filter,
      );
  }
}

function provinceGeoZoneIncludes(
  provinceCode: string,
  filter: GeoZoneInclusionFilter,
): boolean {
  switch (filter.type) {
    case GeoZoneType.country:
      return false;
    case GeoZoneType.province:
    case GeoZoneType.city:
    case GeoZoneType.zip:
      return isProvinceIncluded(provinceCode, filter);
  }
}

function cityGeoZoneIncludes(
  provinceCode: string,
  city: string,
  filter: GeoZoneInclusionFilter,
): boolean {
  switch (filter.type) {
    case GeoZoneType.country:
    case GeoZoneType.province:
      return false;
    case GeoZoneType.city:
    case GeoZoneType.zip:
      return (
        isProvinceIncluded(provinceCode, filter) &&
        isSameText(city, filter.city)
      );
  }
}

function zipGeoZoneIncludes(
  provinceCode: string,
  city: string,
  zip: string,
  filter: GeoZoneInclusionFilter,
): boolean {
  switch (filter.type) {
    case GeoZoneType.country:
    case GeoZoneType.province:
    case GeoZoneType.city:
      return false;
    case GeoZoneType.zip:
      return (
        isProvinceIncluded(provinceCode, filter) &&
        isSameText(city, filter.city) &&
        normalizePostalCode(zip) === normalizePostalCode(filter.zip)
      );
  }
}

/** A region includes its provinces. */
function isProvinceIncluded(
  provinceCode: string,
  filter: Exclude<GeoZoneInclusionFilter, CountryGeoZoneInclusionFilter>,
): boolean {
  return listIso3166SubdivisionLineage(
    filter.country_code,
    filter.province_code,
  ).includes(provinceCode);
}

function isSameText(text: string, anotherText: string): boolean {
  return text.trim().toLowerCase() === anotherText.trim().toLowerCase();
}
