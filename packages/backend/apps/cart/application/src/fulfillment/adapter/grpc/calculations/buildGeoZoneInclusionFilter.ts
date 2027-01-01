import { type GeoZoneInclusionFilter } from '@pimiento/backend-fulfillment-grpc';

import { type DeliveryAddress } from '../../../domain/models/DeliveryAddress.js';

/** The most specific filter that the address allows. */
export function buildGeoZoneInclusionFilter({
  city,
  countryCode,
  postalCode,
  provinceCode,
}: DeliveryAddress): GeoZoneInclusionFilter {
  if (provinceCode === null) {
    return { filter: { $case: 'country', country: { countryCode } } };
  }

  if (postalCode === null) {
    return {
      filter: { $case: 'city', city: { city, countryCode, provinceCode } },
    };
  }

  return {
    filter: {
      $case: 'zip',
      zip: { city, countryCode, provinceCode, zip: postalCode },
    },
  };
}
