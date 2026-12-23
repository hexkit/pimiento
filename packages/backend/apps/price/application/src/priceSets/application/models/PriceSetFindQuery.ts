import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';

import { type PriceSetFindFilters } from './PriceSetFindFilters.js';

@Query({
  identifier: 'price.priceSet.find',
})
export class PriceSetFindQuery {
  public readonly filters: PriceSetFindFilters;

  constructor(properties: PriceSetFindQuery) {
    this.filters = properties.filters;
  }
}
