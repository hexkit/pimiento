import { type StoreCountry } from '@pimiento/backend-http';

import { type ShopperCountry } from '../models/ShopperCountry.ts';

export function resolveShopperCountry(
  storeCountries: readonly StoreCountry[],
  chosenCountryCode: string | undefined,
): ShopperCountry {
  const chosenStoreCountry: StoreCountry | undefined = storeCountries.find(
    ({ countryCode }: StoreCountry): boolean =>
      countryCode === chosenCountryCode,
  );

  return {
    storeCountry: chosenStoreCountry ?? findOnlyCountry(storeCountries),
    unservedCountryCode:
      chosenStoreCountry === undefined ? chosenCountryCode : undefined,
  };
}

function findOnlyCountry(
  storeCountries: readonly StoreCountry[],
): StoreCountry | undefined {
  return storeCountries.length === 1 ? storeCountries[0] : undefined;
}
