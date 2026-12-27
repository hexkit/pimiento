import {
  isIso3166CountryCode,
  isIso3166SubdivisionCode,
} from '@pimiento/backend-iso-3166';

import { isFilledText } from '../../../fields/domain/calculations/isFilledText.js';
import { isNullOr } from '../../../fields/domain/calculations/isNullOr.js';
import { isStorableText } from '../../../fields/domain/calculations/isStorableText.js';
import { type TaxZoneArea } from '../models/TaxZoneArea.js';
import { TaxZoneAreaEffect } from '../models/TaxZoneAreaEffect.js';
import { type TaxZonePostalCode } from '../models/TaxZonePostalCode.js';
import { TaxZonePostalCodeType } from '../models/TaxZonePostalCodeType.js';
import { normalizePostalCode } from './normalizePostalCode.js';

function isValidPostalCodeText(postalCode: string): boolean {
  return isStorableText(postalCode) && normalizePostalCode(postalCode) !== '';
}

function isValidPostalCode(postalCode: TaxZonePostalCode): boolean {
  if (postalCode.type !== TaxZonePostalCodeType.range) {
    return isValidPostalCodeText(postalCode.value);
  }

  const [from, to]: [string, string] = [
    normalizePostalCode(postalCode.from),
    normalizePostalCode(postalCode.to),
  ];

  return (
    isValidPostalCodeText(postalCode.from) &&
    isValidPostalCodeText(postalCode.to) &&
    from.length === to.length &&
    from <= to
  );
}

function isValidTaxZoneArea(area: TaxZoneArea): boolean {
  return (
    isIso3166CountryCode(area.countryCode) &&
    isNullOr(area.provinceCode, (provinceCode: string): boolean =>
      isIso3166SubdivisionCode(area.countryCode, provinceCode),
    ) &&
    isNullOr(area.city, isFilledText) &&
    isNullOr(area.postalCode, isValidPostalCode)
  );
}

export function isValidTaxZoneAreas(areas: readonly TaxZoneArea[]): boolean {
  return (
    areas.some(
      (area: TaxZoneArea): boolean => area.effect === TaxZoneAreaEffect.include,
    ) && areas.every(isValidTaxZoneArea)
  );
}
