import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';
import { type Pagination } from '@pimiento/backend-common';

import { type ProductTypeFindFilters } from './ProductTypeFindFilters.js';

@Query({
  identifier: 'product.productType.find',
})
export class ProductTypeFindQuery {
  public readonly filters: ProductTypeFindFilters;
  public readonly pagination: Pagination | undefined;

  constructor(
    properties: Pick<ProductTypeFindQuery, 'filters'> &
      Partial<ProductTypeFindQuery>,
  ) {
    this.filters = properties.filters;
    this.pagination = properties.pagination;
  }
}
