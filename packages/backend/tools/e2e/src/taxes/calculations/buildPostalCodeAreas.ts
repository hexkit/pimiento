import { type TaxZoneCreation } from '@pimiento/backend-http';

export function buildPostalCodeAreas(
  countryCode: string,
  postalCodePrefix: string,
): TaxZoneCreation['areas'] {
  return [
    {
      city: null,
      countryCode,
      effect: 'include',
      postalCode: { type: 'prefix', value: postalCodePrefix },
      provinceCode: null,
    },
  ];
}
