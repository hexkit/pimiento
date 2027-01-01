import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';

import { type StoreCountry } from '../../domain/models/StoreCountry.js';

@Query({
  identifier: 'cart.country-currency.find',
})
export class CountryCurrencyFindQuery {
  /** Ends before the command that needs the currency has to be stored. */
  public readonly deadline: Date;
  public readonly filters: StoreCountry;

  constructor(properties: CountryCurrencyFindQuery) {
    this.deadline = properties.deadline;
    this.filters = properties.filters;
  }
}
