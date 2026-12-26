import { type CreateGeoZone } from '@pimiento/backend-fulfillment-grpc';

export function buildCountryGeoZones(
  countryCodes: readonly string[],
): CreateGeoZone[] {
  return countryCodes.map((countryCode: string): CreateGeoZone => ({
    zone: { $case: 'country', country: { countryCode } },
  }));
}
