import { type PostalCodeSpan } from '../models/PostalCodeSpan.js';
import { type TaxZonePostalCode } from '../models/TaxZonePostalCode.js';
import { TaxZonePostalCodeType } from '../models/TaxZonePostalCodeType.js';
import { normalizePostalCode } from './normalizePostalCode.js';

const EXTENDED_ZIP_CODE_LENGTH: number = 9;
const EXTENDED_ZIP_CODE_PATTERN: RegExp = /^\d{9}$/;
const EXTENDED_ZIP_CODE_PREFIX_PATTERN: RegExp = /^\d{6,9}$/;

/** The ZIP codes of nine digits an area names, or null when it names others. */
export function buildExtendedZipCodeSpan(
  postalCode: TaxZonePostalCode,
): PostalCodeSpan | null {
  if (postalCode.type === TaxZonePostalCodeType.prefix) {
    const prefix: string = normalizePostalCode(postalCode.value);

    return EXTENDED_ZIP_CODE_PREFIX_PATTERN.test(prefix)
      ? {
          from: prefix.padEnd(EXTENDED_ZIP_CODE_LENGTH, '0'),
          to: prefix.padEnd(EXTENDED_ZIP_CODE_LENGTH, '9'),
        }
      : null;
  }

  const [from, to]: [string, string] =
    postalCode.type === TaxZonePostalCodeType.range
      ? [
          normalizePostalCode(postalCode.from),
          normalizePostalCode(postalCode.to),
        ]
      : [
          normalizePostalCode(postalCode.value),
          normalizePostalCode(postalCode.value),
        ];

  return EXTENDED_ZIP_CODE_PATTERN.test(from) &&
    EXTENDED_ZIP_CODE_PATTERN.test(to)
    ? { from, to }
    : null;
}
