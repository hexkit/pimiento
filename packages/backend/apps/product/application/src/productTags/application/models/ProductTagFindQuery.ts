import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';
import { type Pagination } from '@pimiento/backend-common';

import { type ProductTagFindFilters } from './ProductTagFindFilters.js';

@Query({
  identifier: 'product.productTag.find',
})
export class ProductTagFindQuery {
  public readonly filters: ProductTagFindFilters;
  public readonly pagination: Pagination | undefined;

  constructor(
    properties: Pick<ProductTagFindQuery, 'filters'> &
      Partial<ProductTagFindQuery>,
  ) {
    this.filters = properties.filters;
    this.pagination = properties.pagination;
  }
}
