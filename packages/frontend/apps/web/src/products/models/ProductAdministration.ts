import {
  type Currency,
  type Product,
  type ProductCategory,
  type ProductOption,
  type ProductType,
  type ProductVariantPage,
  type ShippingProfile,
  type TaxClass,
} from '@pimiento/backend-http';

import { type ProductRelationPage } from './ProductRelation.ts';

export interface ProductAdministration {
  categoryPage: ProductRelationPage;
  currencies: readonly Currency[];
  product: Product;
  productOptions: readonly ProductOption[];
  sharedOptions: readonly ProductOption[];
  shippingProfiles: readonly ShippingProfile[];
  tagPage: ProductRelationPage;
  taxClass: TaxClass | undefined;
  taxClassCategory: ProductCategory | undefined;
  types: readonly ProductType[];
  variantPage: ProductVariantPage;
}
