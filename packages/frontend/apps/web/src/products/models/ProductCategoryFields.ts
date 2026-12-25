import { type ProductCategoryUpdate } from '@pimiento/backend-http';

export type ProductCategoryFields = Pick<
  ProductCategoryUpdate,
  'handle' | 'rank'
> &
  Required<Omit<ProductCategoryUpdate, 'handle' | 'rank'>>;
