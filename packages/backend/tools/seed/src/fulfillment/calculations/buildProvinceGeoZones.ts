import { type CreateGeoZone } from '@pimiento/backend-fulfillment-grpc';

export function buildProvinceGeoZones(
  countryCode: string,
  provinceCodes: readonly string[],
): CreateGeoZone[] {
  return provinceCodes.map((provinceCode: string): CreateGeoZone => ({
    zone: { $case: 'province', province: { countryCode, provinceCode } },
  }));
}
