import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';
import { type Pagination } from '@pimiento/backend-common';

import { type ProductVariantFindFilters } from './ProductVariantFindFilters.js';

@Query({
  identifier: 'product.productVariant.find',
})
export class ProductVariantFindQuery {
  public readonly filters: ProductVariantFindFilters;
  public readonly pagination: Pagination | undefined;

  constructor(
    properties: Pick<ProductVariantFindQuery, 'filters'> &
      Partial<ProductVariantFindQuery>,
  ) {
    this.filters = properties.filters;
    this.pagination = properties.pagination;
  }
}
