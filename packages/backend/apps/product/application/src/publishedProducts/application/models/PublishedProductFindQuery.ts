import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';
import { type Pagination } from '@pimiento/backend-common';

import { type PublishedProductFindFilters } from './PublishedProductFindFilters.js';

@Query({
  identifier: 'product.publishedProduct.find',
})
export class PublishedProductFindQuery {
  public readonly filters: PublishedProductFindFilters;
  public readonly pagination: Pagination;

  constructor(properties: PublishedProductFindQuery) {
    this.filters = properties.filters;
    this.pagination = properties.pagination;
  }
}
