import { type StoreCountry } from '@pimiento/backend-http';

export function listOtherCountries(
  storeCountries: readonly StoreCountry[],
  countryCode: string,
): StoreCountry[] {
  return storeCountries.filter(
    (storeCountry: StoreCountry): boolean =>
      storeCountry.countryCode !== countryCode,
  );
}
