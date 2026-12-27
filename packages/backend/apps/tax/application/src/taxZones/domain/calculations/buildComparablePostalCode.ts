import { ZIP_CODE_COUNTRY_CODES } from '../data/zipCodeCountryCodes.js';
import { normalizePostalCode } from './normalizePostalCode.js';

const EXTENDED_ZIP_CODE_PATTERN: RegExp = /^\d{9}$/;
const ZIP_CODE_LENGTH: number = 5;

/**
 * The postal code of an address, to compare it with one of the given length.
 * The four digits that can follow a ZIP code only narrow it, so they do not
 * count against a ZIP code without them.
 */
export function buildComparablePostalCode(
  postalCode: string,
  countryCode: string,
  comparedLength: number,
): string {
  const normalizedPostalCode: string = normalizePostalCode(postalCode);

  return comparedLength === ZIP_CODE_LENGTH &&
    ZIP_CODE_COUNTRY_CODES.has(countryCode) &&
    EXTENDED_ZIP_CODE_PATTERN.test(normalizedPostalCode)
    ? normalizedPostalCode.slice(0, ZIP_CODE_LENGTH)
    : normalizedPostalCode;
}
