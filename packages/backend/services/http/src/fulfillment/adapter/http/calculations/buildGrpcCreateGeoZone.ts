import { type CreateGeoZone } from '@pimiento/backend-fulfillment-grpc';
import { type GeoZoneCreation } from '@pimiento/backend-http';

export function buildGrpcCreateGeoZone(
  geoZoneCreation: GeoZoneCreation,
): CreateGeoZone {
  switch (geoZoneCreation.type) {
    case 'country':
      return {
        zone: {
          $case: 'country',
          country: { countryCode: geoZoneCreation.countryCode },
        },
      };
    case 'province':
      return {
        zone: {
          $case: 'province',
          province: {
            countryCode: geoZoneCreation.countryCode,
            provinceCode: geoZoneCreation.provinceCode,
          },
        },
      };
    case 'city':
      return {
        zone: {
          $case: 'city',
          city: {
            city: geoZoneCreation.city,
            countryCode: geoZoneCreation.countryCode,
            provinceCode: geoZoneCreation.provinceCode,
          },
        },
      };
    case 'zip':
      return {
        zone: {
          $case: 'zip',
          zip: {
            city: geoZoneCreation.city,
            countryCode: geoZoneCreation.countryCode,
            provinceCode: geoZoneCreation.provinceCode,
            zip: geoZoneCreation.zip,
          },
        },
      };
  }
}
