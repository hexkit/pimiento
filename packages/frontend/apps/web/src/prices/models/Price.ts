import {
  type ProductVariantPrice,
  type ShippingOptionPrice,
} from '@pimiento/backend-http';

export type Price = ProductVariantPrice | ShippingOptionPrice;
