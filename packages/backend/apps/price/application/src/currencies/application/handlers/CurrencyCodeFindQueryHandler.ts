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
  constructor(
    @inject(currencyPersistenceOutputPortIdentifier)
    private readonly currencyPersistenceOutputPort: CurrencyPersistenceOutputPort,
  ) {}

  public async handle(query: CurrencyFindQuery): Promise<Currency[]> {
    return this.currencyPersistenceOutputPort.findByCodes(query);
  }
}
