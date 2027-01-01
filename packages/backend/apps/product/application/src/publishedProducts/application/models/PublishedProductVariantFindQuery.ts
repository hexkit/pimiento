import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';
import { type Pagination } from '@pimiento/backend-common';

import { type PublishedProductVariantFindFilters } from './PublishedProductVariantFindFilters.js';

@Query({
  identifier: 'product.publishedProductVariant.find',
})
export class PublishedProductVariantFindQuery {
  public readonly filters: PublishedProductVariantFindFilters;
  public readonly pagination: Pagination | undefined;

  constructor(
    properties: Pick<PublishedProductVariantFindQuery, 'filters'> &
      Partial<PublishedProductVariantFindQuery>,
  ) {
    this.filters = properties.filters;
    this.pagination = properties.pagination;
  }
}
