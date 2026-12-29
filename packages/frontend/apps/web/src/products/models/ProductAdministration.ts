import {
  type Currency,
  type Product,
  type ProductCategory,
  type ProductOption,
  type ProductTag,
  type ProductType,
  type ProductVariantPage,
  type ShippingProfile,
  type TaxClass,
} from '@pimiento/backend-http';

export interface ProductAdministration {
  categories: readonly ProductCategory[];
  currencies: readonly Currency[];
  product: Product;
  productOptions: readonly ProductOption[];
  sharedOptions: readonly ProductOption[];
  shippingProfiles: readonly ShippingProfile[];
  tags: readonly ProductTag[];
  taxClass: TaxClass | undefined;
  types: readonly ProductType[];
  variantPage: ProductVariantPage;
}
