import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';
import { type Pagination } from '@pimiento/backend-common';

import { type ProductCategoryFindFilters } from './ProductCategoryFindFilters.js';

@Query({
  identifier: 'product.productCategory.find',
})
export class ProductCategoryFindQuery {
  public readonly filters: ProductCategoryFindFilters;
  public readonly pagination: Pagination | undefined;

  constructor(
    properties: Pick<ProductCategoryFindQuery, 'filters'> &
      Partial<ProductCategoryFindQuery>,
  ) {
    this.filters = properties.filters;
    this.pagination = properties.pagination;
  }
}
