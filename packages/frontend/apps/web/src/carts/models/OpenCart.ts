import { type Cart, type StoreCountry } from '@pimiento/backend-http';

export interface OpenCart {
  cart: Cart;
  /** Undefined when they cannot be read. */
  storeCountries: StoreCountry[] | undefined;
  storeName: string;
}
