import {
  QueryHandler,
  type CqrsQueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { type FulfillmentSet } from '../../domain/models/FulfillmentSet.js';
import { FulfillmentSetFindQuery } from '../models/FulfillmentSetFindQuery.js';
import {
  type FulfillmentSetPersistenceOutputPort,
  fulfillmentSetPersistenceOutputPortIdentifier,
} from '../ports/FulfillmentSetPersistenceOutputPort.js';

@QueryHandler({
  query: FulfillmentSetFindQuery,
})
@injectable()
export class FulfillmentSetFindQueryHandler implements CqrsQueryHandler<
  FulfillmentSetFindQuery,
  FulfillmentSet[]
> {
  readonly #fulfillmentSetPersistenceOutputPort: FulfillmentSetPersistenceOutputPort;

  constructor(
    @inject(fulfillmentSetPersistenceOutputPortIdentifier)
    fulfillmentSetPersistenceOutputPort: FulfillmentSetPersistenceOutputPort,
  ) {
    this.#fulfillmentSetPersistenceOutputPort =
      fulfillmentSetPersistenceOutputPort;
  }

  public async handle(
    query: FulfillmentSetFindQuery,
  ): Promise<FulfillmentSet[]> {
    return this.#fulfillmentSetPersistenceOutputPort.findMany(query);
  }
}
