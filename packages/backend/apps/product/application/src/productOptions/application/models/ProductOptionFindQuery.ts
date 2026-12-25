import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';
import { type Pagination } from '@pimiento/backend-common';

import { type ProductOptionFindFilters } from './ProductOptionFindFilters.js';

@Query({
  identifier: 'product.productOption.find',
})
export class ProductOptionFindQuery {
  public readonly filters: ProductOptionFindFilters;
  public readonly pagination: Pagination | undefined;

  constructor(
    properties: Pick<ProductOptionFindQuery, 'filters'> &
      Partial<ProductOptionFindQuery>,
  ) {
    this.filters = properties.filters;
    this.pagination = properties.pagination;
  }
}
