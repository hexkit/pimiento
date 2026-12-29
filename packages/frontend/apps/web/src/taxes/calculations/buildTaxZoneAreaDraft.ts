import { type TaxZoneArea } from '@pimiento/backend-http';

import { type TaxZoneAreaDraft } from '../models/TaxZoneAreaDraft.ts';

export function buildTaxZoneAreaDraft(
  area: TaxZoneArea | undefined,
): TaxZoneAreaDraft {
  const { city, countryCode, effect, postalCode, provinceCode }: TaxZoneArea =
    area ?? {
      city: null,
      countryCode: '',
      effect: 'include',
      postalCode: null,
      provinceCode: null,
    };

  return {
    city: city ?? '',
    countryCodes: countryCode === '' ? [] : [countryCode],
    effect,
    postalCodeFrom: postalCode?.type === 'range' ? postalCode.from : '',
    postalCodeKind: postalCode?.type ?? 'any',
    postalCodes:
      postalCode === null || postalCode.type === 'range'
        ? ''
        : postalCode.value,
    postalCodeTo: postalCode?.type === 'range' ? postalCode.to : '',
    provinceCodes: provinceCode === null ? [] : [provinceCode],
  };
}
