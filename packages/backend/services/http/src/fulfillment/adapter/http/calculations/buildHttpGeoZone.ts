import { type GeoZone } from '@pimiento/backend-fulfillment-grpc';
import { type GeoZone as HttpGeoZone } from '@pimiento/backend-http';

export function buildHttpGeoZone(geoZone: GeoZone): HttpGeoZone {
  switch (geoZone.zone?.$case) {
    case 'country':
      return {
        countryCode: geoZone.zone.country.countryCode,
        id: geoZone.id,
        serviceZoneId: geoZone.serviceZoneId,
        type: 'country',
      };
    case 'province':
      return {
        countryCode: geoZone.zone.province.countryCode,
        id: geoZone.id,
        provinceCode: geoZone.zone.province.provinceCode,
        serviceZoneId: geoZone.serviceZoneId,
        type: 'province',
      };
    case 'city':
      return {
        city: geoZone.zone.city.city,
        countryCode: geoZone.zone.city.countryCode,
        id: geoZone.id,
        provinceCode: geoZone.zone.city.provinceCode,
        serviceZoneId: geoZone.serviceZoneId,
        type: 'city',
      };
    case 'zip':
      return {
        city: geoZone.zone.zip.city,
        countryCode: geoZone.zone.zip.countryCode,
        id: geoZone.id,
        provinceCode: geoZone.zone.zip.provinceCode,
        serviceZoneId: geoZone.serviceZoneId,
        type: 'zip',
        zip: geoZone.zone.zip.zip,
      };
    case undefined:
      throw new Error(
        'The service zone service answered a geo zone without a zone',
      );
  }
}
