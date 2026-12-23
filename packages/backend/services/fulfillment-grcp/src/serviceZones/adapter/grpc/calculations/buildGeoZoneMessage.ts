import {
  type GeoZone,
  GeoZoneType,
} from '@pimiento/backend-fulfillment-application';
import { type GeoZone as GeoZoneMessage } from '@pimiento/backend-fulfillment-grpc';

function buildGeoZoneMessageZone(geoZone: GeoZone): GeoZoneMessage['zone'] {
  switch (geoZone.type) {
    case GeoZoneType.country:
      return {
        $case: 'country',
        country: {
          countryCode: geoZone.country_code,
        },
      };
    case GeoZoneType.province:
      return {
        $case: 'province',
        province: {
          countryCode: geoZone.country_code,
          provinceCode: geoZone.province_code,
        },
      };
    case GeoZoneType.city:
      return {
        $case: 'city',
        city: {
          city: geoZone.city,
          countryCode: geoZone.country_code,
          provinceCode: geoZone.province_code,
        },
      };
    case GeoZoneType.zip:
      return {
        $case: 'zip',
        zip: {
          city: geoZone.city,
          countryCode: geoZone.country_code,
          provinceCode: geoZone.province_code,
          zip: geoZone.zip,
        },
      };
  }
}

export function buildGeoZoneMessage(geoZone: GeoZone): GeoZoneMessage {
  return {
    id: geoZone.id,
    serviceZoneId: geoZone.serviceZone.id,
    zone: buildGeoZoneMessageZone(geoZone),
  };
}
