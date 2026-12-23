import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';
import { type Pagination } from '@pimiento/backend-common';

import { type StoreFindFilters } from './StoreFindFilters.js';

@Query({
  identifier: 'store.store.find',
})
export class StoreFindQuery {
  public readonly filters: StoreFindFilters;
  public readonly pagination: Pagination | undefined;

  constructor(
    properties: Pick<StoreFindQuery, 'filters'> & Partial<StoreFindQuery>,
  ) {
    this.filters = properties.filters;
    this.pagination = properties.pagination;
  }
}
