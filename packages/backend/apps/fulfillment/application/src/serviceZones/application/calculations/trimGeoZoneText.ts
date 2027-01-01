import { GeoZoneType } from '../../domain/models/GeoZoneType.js';
import { type GeoZoneToCreate } from '../models/GeoZoneToCreate.js';

/** Spaces around a city or a postal code would keep addresses from matching. */
export function trimGeoZoneText(geoZone: GeoZoneToCreate): GeoZoneToCreate {
  switch (geoZone.type) {
    case GeoZoneType.country:
    case GeoZoneType.province:
      return geoZone;
    case GeoZoneType.city:
      return { ...geoZone, city: geoZone.city.trim() };
    case GeoZoneType.zip:
      return {
        ...geoZone,
        city: geoZone.city.trim(),
        zip: geoZone.zip.trim(),
      };
  }
}
