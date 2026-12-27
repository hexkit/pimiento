import { ISO_3166_2_CODES } from '../data/iso3166SubdivisionCodes.js';

const COUNTRY_CODE_LENGTH: number = 2;

const DIVIDED_COUNTRY_CODES: ReadonlySet<string> = new Set(
  [...ISO_3166_2_CODES].map((code: string): string =>
    code.slice(0, COUNTRY_CODE_LENGTH),
  ),
);

/** Whether ISO 3166-2 assigns any code inside the country. */
export function hasIso3166Subdivisions(countryCode: string): boolean {
  return DIVIDED_COUNTRY_CODES.has(countryCode);
}
