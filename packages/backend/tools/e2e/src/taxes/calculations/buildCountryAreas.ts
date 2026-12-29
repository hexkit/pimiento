import {
  type TaxZoneAreaCreation,
  type TaxZoneCreation,
} from '@pimiento/backend-http';

export function buildCountryAreas(
  countryCode: string,
  excludedProvinceCodes: readonly string[],
): TaxZoneCreation['areas'] {
  return [
    {
      city: null,
      countryCode,
      effect: 'include',
      postalCode: null,
      provinceCode: null,
    },
    ...excludedProvinceCodes.map(
      (provinceCode: string): TaxZoneAreaCreation => ({
        city: null,
        countryCode,
        effect: 'exclude',
        postalCode: null,
        provinceCode,
      }),
    ),
  ];
}
