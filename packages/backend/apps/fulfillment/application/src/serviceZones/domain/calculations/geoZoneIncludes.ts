import { type GeoZone } from '../models/GeoZone.js';
import { type GeoZoneInclusionFilter } from '../models/GeoZoneInclusionFilter.js';
import { GeoZoneType } from '../models/GeoZoneType.js';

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
      return provinceCode === filter.province_code;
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
      return provinceCode === filter.province_code && city === filter.city;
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
        provinceCode === filter.province_code &&
        city === filter.city &&
        zip === filter.zip
      );
  }
}
