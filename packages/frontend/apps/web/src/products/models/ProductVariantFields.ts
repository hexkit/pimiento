import { type ProductVariantUpdate } from '@pimiento/backend-http';

export type ProductVariantFields = Pick<ProductVariantUpdate, 'rank'> &
  Required<Omit<ProductVariantUpdate, 'rank'>>;
