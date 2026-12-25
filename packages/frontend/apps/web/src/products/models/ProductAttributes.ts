import { type Product } from '@pimiento/backend-http';

export type ProductAttributes = Pick<
  Product,
  | 'height'
  | 'hsCode'
  | 'length'
  | 'material'
  | 'midCode'
  | 'originCountry'
  | 'weight'
  | 'width'
>;
