import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';

import { type PriceFindFilters } from './PriceFindFilters.js';

@Query({
  identifier: 'price.price.find',
})
export class PriceFindQuery {
  public readonly filters: PriceFindFilters;

  constructor(properties: PriceFindQuery) {
    this.filters = properties.filters;
  }
}
