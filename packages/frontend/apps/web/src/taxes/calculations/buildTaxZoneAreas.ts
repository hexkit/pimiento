import {
  type TaxZoneArea,
  type TaxZonePostalCode,
} from '@pimiento/backend-http';

import { type TaxZoneAreaDraft } from '../models/TaxZoneAreaDraft.ts';

const POSTAL_CODE_SEPARATOR: RegExp = /[,\n]/;

function listPostalCodes({
  postalCodeFrom,
  postalCodeKind,
  postalCodes,
  postalCodeTo,
}: TaxZoneAreaDraft): (TaxZonePostalCode | null)[] {
  switch (postalCodeKind) {
    case 'any':
      return [null];
    case 'exact':
    case 'prefix':
      return postalCodes
        .split(POSTAL_CODE_SEPARATOR)
        .map((postalCode: string): string => postalCode.trim())
        .filter((postalCode: string): boolean => postalCode !== '')
        .map((value: string): TaxZonePostalCode => ({
          type: postalCodeKind,
          value,
        }));
    case 'range': {
      const [from, to]: [string, string] = [
        postalCodeFrom.trim(),
        postalCodeTo.trim(),
      ];

      return from === '' || to === '' ? [] : [{ from, to, type: 'range' }];
    }
  }
}

export function buildTaxZoneAreas(draft: TaxZoneAreaDraft): TaxZoneArea[] {
  const { countryCodes, effect }: TaxZoneAreaDraft = draft;
  const [countryCode, ...otherCountryCodes]: readonly string[] = countryCodes;

  if (countryCode === undefined) {
    return [];
  }

  if (otherCountryCodes.length > 0) {
    return countryCodes.map((code: string): TaxZoneArea => ({
      city: null,
      countryCode: code,
      effect,
      postalCode: null,
      provinceCode: null,
    }));
  }

  const city: string = draft.city.trim();
  const provinceCodes: readonly (string | null)[] =
    draft.provinceCodes.length === 0 ? [null] : draft.provinceCodes;

  return provinceCodes.flatMap((provinceCode: string | null): TaxZoneArea[] =>
    listPostalCodes(draft).map(
      (postalCode: TaxZonePostalCode | null): TaxZoneArea => ({
        city: city === '' ? null : city,
        countryCode,
        effect,
        postalCode,
        provinceCode,
      }),
    ),
  );
}
