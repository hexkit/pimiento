import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';
import { type Pagination } from '@pimiento/backend-common';

import { type IndexedProductFindFilters } from './IndexedProductFindFilters.js';
import { type IndexedProductSort } from './IndexedProductSort.js';

@Query({
  identifier: 'product.indexedProduct.find',
})
export class IndexedProductFindQuery {
  public readonly filters: IndexedProductFindFilters;
  public readonly pagination: Pagination;
  public readonly sort: IndexedProductSort;

  constructor(properties: IndexedProductFindQuery) {
    this.filters = properties.filters;
    this.pagination = properties.pagination;
    this.sort = properties.sort;
  }
}
