import {
  type PublishedProduct,
  type PublishedProductVariant,
  type StoreCountry,
} from '@pimiento/backend-http';

export interface ProductDetails {
  product: PublishedProduct;
  storeCountries: StoreCountry[];
  variants: PublishedProductVariant[];
}
