import { type StoreCountry } from '@pimiento/backend-http';

export interface ShopperCountry {
  storeCountry: StoreCountry | undefined;
  unservedCountryCode: string | undefined;
}
