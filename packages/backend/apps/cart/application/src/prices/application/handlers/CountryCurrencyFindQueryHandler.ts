import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { type Currency } from '../../domain/models/Currency.js';
import { CountryCurrencyFindQuery } from '../models/CountryCurrencyFindQuery.js';
import { CountryCurrencyFinder } from '../services/CountryCurrencyFinder.js';

@QueryHandler({
  query: CountryCurrencyFindQuery,
})
@injectable()
export class CountryCurrencyFindQueryHandler implements CqrsQueryHandler<
  CountryCurrencyFindQuery,
  Currency | null
> {
  readonly #countryCurrencyFinder: CountryCurrencyFinder;

  constructor(
    @inject(CountryCurrencyFinder)
    countryCurrencyFinder: CountryCurrencyFinder,
  ) {
    this.#countryCurrencyFinder = countryCurrencyFinder;
  }

  public async handle(
    query: CountryCurrencyFindQuery,
  ): Promise<Currency | null> {
    return this.#countryCurrencyFinder.findOne(query.filters, query.deadline);
  }
}
