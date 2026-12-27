import { isIso3166CountryCode } from '@pimiento/backend-iso-3166';

export function areValidCountryCodes(countryCodes: readonly string[]): boolean {
  return (
    new Set(countryCodes).size === countryCodes.length &&
    countryCodes.every((countryCode: string): boolean =>
      isIso3166CountryCode(countryCode),
    )
  );
}
