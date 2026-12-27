import { ISO_3166_1_ALPHA_2_CODES } from '../data/iso3166CountryCodes.js';

export function isIso3166CountryCode(countryCode: string): boolean {
  return ISO_3166_1_ALPHA_2_CODES.has(countryCode);
}
