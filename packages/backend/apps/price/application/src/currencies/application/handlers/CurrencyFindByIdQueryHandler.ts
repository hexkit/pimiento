import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { type Currency } from '../../domain/models/Currency.js';
import { CurrencyFindByIdQuery } from '../models/CurrencyFindByIdQuery.js';
import {
  type CurrencyPersistenceOutputPort,
  currencyPersistenceOutputPortIdentifier,
} from '../ports/CurrencyPersistenceOutputPort.js';

@QueryHandler({
  query: CurrencyFindByIdQuery,
})
@injectable()
export class CurrencyFindByIdQueryHandler implements CqrsQueryHandler<
  CurrencyFindByIdQuery,
  Currency | null
> {
  readonly #currencyPersistenceOutputPort: CurrencyPersistenceOutputPort;

  constructor(
    @inject(currencyPersistenceOutputPortIdentifier)
    currencyPersistenceOutputPort: CurrencyPersistenceOutputPort,
  ) {
    this.#currencyPersistenceOutputPort = currencyPersistenceOutputPort;
  }

  public async handle(query: CurrencyFindByIdQuery): Promise<Currency | null> {
    return this.#currencyPersistenceOutputPort.findById(query);
  }
}
