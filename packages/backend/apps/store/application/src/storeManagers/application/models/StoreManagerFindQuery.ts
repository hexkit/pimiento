import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';

import { type StoreManagerFindFilters } from './StoreManagerFindFilters.js';

@Query({
  identifier: 'store.storeManager.find',
})
export class StoreManagerFindQuery {
  public readonly filters: StoreManagerFindFilters;

  constructor(properties: StoreManagerFindQuery) {
    this.filters = properties.filters;
  }
}
