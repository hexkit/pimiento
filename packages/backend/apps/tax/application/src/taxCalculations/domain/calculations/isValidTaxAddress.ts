import {
  isIso3166CountryCode,
  isIso3166SubdivisionCode,
} from '@pimiento/backend-iso-3166';

import { isFilledText } from '../../../fields/domain/calculations/isFilledText.js';
import { isNullOr } from '../../../fields/domain/calculations/isNullOr.js';
import { type TaxAddress } from '../../../taxZones/domain/models/TaxAddress.js';

/** A province code says nothing without its country. */
export function isValidTaxAddress({
  city,
  countryCode,
  postalCode,
  provinceCode,
}: TaxAddress): boolean {
  return (
    isNullOr(countryCode, isIso3166CountryCode) &&
    isNullOr(
      provinceCode,
      (code: string): boolean =>
        countryCode !== null && isIso3166SubdivisionCode(countryCode, code),
    ) &&
    isNullOr(city, isFilledText) &&
    isNullOr(postalCode, isFilledText)
  );
}
