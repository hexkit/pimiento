import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';

import { type CurrencyFindFilters } from './CurrencyFindFilters.js';

@Query({
  identifier: 'price.currency.find',
})
export class CurrencyFindQuery {
  public readonly filters: CurrencyFindFilters;

  constructor(properties: CurrencyFindQuery) {
    this.filters = properties.filters;
  }
}
