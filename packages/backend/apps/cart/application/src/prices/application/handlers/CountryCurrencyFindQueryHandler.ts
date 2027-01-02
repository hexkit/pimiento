import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { type CountryCurrency } from '../../domain/models/CountryCurrency.js';
import { CountryCurrencyFindQuery } from '../models/CountryCurrencyFindQuery.js';
import { CountryCurrencyFinder } from '../services/CountryCurrencyFinder.js';

@QueryHandler({
  query: CountryCurrencyFindQuery,
})
@injectable()
export class CountryCurrencyFindQueryHandler implements CqrsQueryHandler<
  CountryCurrencyFindQuery,
  CountryCurrency | null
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
  ): Promise<CountryCurrency | null> {
    return this.#countryCurrencyFinder.findOne(query.filters, query.deadline);
  }
}
