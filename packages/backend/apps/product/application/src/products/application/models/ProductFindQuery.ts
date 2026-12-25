import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';
import { type Pagination } from '@pimiento/backend-common';

import { type ProductFindFilters } from './ProductFindFilters.js';

@Query({
  identifier: 'product.product.find',
})
export class ProductFindQuery {
  public readonly filters: ProductFindFilters;
  public readonly pagination: Pagination | undefined;

  constructor(
    properties: Pick<ProductFindQuery, 'filters'> & Partial<ProductFindQuery>,
  ) {
    this.filters = properties.filters;
    this.pagination = properties.pagination;
  }
}
