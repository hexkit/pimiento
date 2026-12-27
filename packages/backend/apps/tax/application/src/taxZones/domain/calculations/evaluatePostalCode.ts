import { buildDecidedTruth } from '../../../truths/domain/calculations/buildDecidedTruth.js';
import { type Truth } from '../../../truths/domain/models/Truth.js';
import { ZIP_CODE_COUNTRY_CODES } from '../data/zipCodeCountryCodes.js';
import { type PostalCodeSpan } from '../models/PostalCodeSpan.js';
import { TaxAddressField } from '../models/TaxAddressField.js';
import { type TaxZonePostalCode } from '../models/TaxZonePostalCode.js';
import { TaxZonePostalCodeType } from '../models/TaxZonePostalCodeType.js';
import { buildComparablePostalCode } from './buildComparablePostalCode.js';
import { buildExtendedZipCodeSpan } from './buildExtendedZipCodeSpan.js';
import { normalizePostalCode } from './normalizePostalCode.js';

const SHORT_ZIP_CODE_PATTERN: RegExp = /^\d{5}$/;

function isPostalCodeCovered(
  areaPostalCode: TaxZonePostalCode,
  addressPostalCode: string,
  countryCode: string,
): boolean {
  switch (areaPostalCode.type) {
    case TaxZonePostalCodeType.exact: {
      const value: string = normalizePostalCode(areaPostalCode.value);

      return (
        buildComparablePostalCode(
          addressPostalCode,
          countryCode,
          value.length,
        ) === value
      );
    }
    case TaxZonePostalCodeType.prefix:
      return normalizePostalCode(addressPostalCode).startsWith(
        normalizePostalCode(areaPostalCode.value),
      );
    case TaxZonePostalCodeType.range: {
      const [from, to]: [string, string] = [
        normalizePostalCode(areaPostalCode.from),
        normalizePostalCode(areaPostalCode.to),
      ];
      const postalCode: string = buildComparablePostalCode(
        addressPostalCode,
        countryCode,
        from.length,
      );

      return (
        postalCode.length === from.length &&
        postalCode >= from &&
        postalCode <= to
      );
    }
  }
}

/** A ZIP code of five digits stands for every one with four digits more. */
function evaluateShortZipCode(
  { from, to }: PostalCodeSpan,
  zipCode: string,
): Truth<TaxAddressField> {
  const [first, last]: [string, string] = [`${zipCode}0000`, `${zipCode}9999`];

  if (last < from || first > to) {
    return buildDecidedTruth(false);
  }

  return from <= first && last <= to
    ? buildDecidedTruth(true)
    : { isDecided: false, missing: [TaxAddressField.postalCode] };
}

/**
 * Whether an area covers a postal code. It is undecided when the area names
 * ZIP codes of nine digits, and the address has only the first five.
 */
export function evaluatePostalCode(
  areaPostalCode: TaxZonePostalCode,
  addressPostalCode: string,
  countryCode: string,
): Truth<TaxAddressField> {
  const postalCode: string = normalizePostalCode(addressPostalCode);
  const isShortZipCode: boolean =
    ZIP_CODE_COUNTRY_CODES.has(countryCode) &&
    SHORT_ZIP_CODE_PATTERN.test(postalCode);
  const zipCodeSpan: PostalCodeSpan | null = isShortZipCode
    ? buildExtendedZipCodeSpan(areaPostalCode)
    : null;

  return zipCodeSpan === null
    ? buildDecidedTruth(
        isPostalCodeCovered(areaPostalCode, addressPostalCode, countryCode),
      )
    : evaluateShortZipCode(zipCodeSpan, postalCode);
}
