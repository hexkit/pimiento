import { type ProductCategorySearchCriteria } from './ProductCategorySearchCriteria.ts';

export type ProductCategoryNameFilter = Pick<
  ProductCategorySearchCriteria,
  'name' | 'nameLike'
>;
