import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { type PriceSet } from '../../domain/models/PriceSet.js';
import { PriceSetFindQuery } from '../models/PriceSetFindQuery.js';
import {
  type PriceSetPersistenceOutputPort,
  priceSetPersistenceOutputPortIdentifier,
} from '../ports/PriceSetPersistenceOutputPort.js';

@QueryHandler({
  query: PriceSetFindQuery,
})
@injectable()
export class PriceSetFindQueryHandler implements CqrsQueryHandler<
  PriceSetFindQuery,
  PriceSet[]
> {
  readonly #priceSetPersistenceOutputPort: PriceSetPersistenceOutputPort;

  constructor(
    @inject(priceSetPersistenceOutputPortIdentifier)
    priceSetPersistenceOutputPort: PriceSetPersistenceOutputPort,
  ) {
    this.#priceSetPersistenceOutputPort = priceSetPersistenceOutputPort;
  }

  public async handle(query: PriceSetFindQuery): Promise<PriceSet[]> {
    return this.#priceSetPersistenceOutputPort.findMany(query);
  }
}
