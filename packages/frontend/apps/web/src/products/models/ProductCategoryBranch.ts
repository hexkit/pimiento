import { type ProductCategory } from '@pimiento/backend-http';

export interface ProductCategoryBranch {
  ancestors: readonly ProductCategory[];
  category: ProductCategory;
}
