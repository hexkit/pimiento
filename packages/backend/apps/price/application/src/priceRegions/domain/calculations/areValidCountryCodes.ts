import { ISO_3166_1_ALPHA_2_CODES } from '../data/iso3166CountryCodes.js';

export function areValidCountryCodes(countryCodes: readonly string[]): boolean {
  return (
    new Set(countryCodes).size === countryCodes.length &&
    countryCodes.every((countryCode: string): boolean =>
      ISO_3166_1_ALPHA_2_CODES.has(countryCode),
    )
  );
}
