import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { type Currency } from '../../domain/models/Currency.js';
import { CurrencyFindQuery } from '../models/CurrencyFindQuery.js';
import {
  type CurrencyPersistenceOutputPort,
  currencyPersistenceOutputPortIdentifier,
} from '../ports/CurrencyPersistenceOutputPort.js';

@QueryHandler({
  query: CurrencyFindQuery,
})
@injectable()
export class CurrencyCodeFindQueryHandler implements CqrsQueryHandler<
  CurrencyFindQuery,
  Currency[]
> {
  readonly #currencyPersistenceOutputPort: CurrencyPersistenceOutputPort;

  constructor(
    @inject(currencyPersistenceOutputPortIdentifier)
    currencyPersistenceOutputPort: CurrencyPersistenceOutputPort,
  ) {
    this.#currencyPersistenceOutputPort = currencyPersistenceOutputPort;
  }

  public async handle(query: CurrencyFindQuery): Promise<Currency[]> {
    return this.#currencyPersistenceOutputPort.findByCodes(query);
  }
}
