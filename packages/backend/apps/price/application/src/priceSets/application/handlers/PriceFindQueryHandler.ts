import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { type Price } from '../../domain/models/Price.js';
import { PriceFindQuery } from '../models/PriceFindQuery.js';
import {
  type PricePersistenceOutputPort,
  pricePersistenceOutputPortIdentifier,
} from '../ports/PricePersistenceOutputPort.js';

@QueryHandler({
  query: PriceFindQuery,
})
@injectable()
export class PriceFindQueryHandler implements CqrsQueryHandler<
  PriceFindQuery,
  Price[]
> {
  readonly #pricePersistenceOutputPort: PricePersistenceOutputPort;

  constructor(
    @inject(pricePersistenceOutputPortIdentifier)
    pricePersistenceOutputPort: PricePersistenceOutputPort,
  ) {
    this.#pricePersistenceOutputPort = pricePersistenceOutputPort;
  }

  public async handle(query: PriceFindQuery): Promise<Price[]> {
    return this.#pricePersistenceOutputPort.findMany(query);
  }
}
