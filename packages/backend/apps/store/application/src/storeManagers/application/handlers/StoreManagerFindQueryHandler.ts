import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { type StoreManager } from '../../domain/models/StoreManager.js';
import { StoreManagerFindQuery } from '../models/StoreManagerFindQuery.js';
import {
  type StoreManagerPersistenceOutputPort,
  storeManagerPersistenceOutputPortIdentifier,
} from '../ports/StoreManagerPersistenceOutputPort.js';

@QueryHandler({
  query: StoreManagerFindQuery,
})
@injectable()
export class StoreManagerFindQueryHandler implements CqrsQueryHandler<
  StoreManagerFindQuery,
  StoreManager[]
> {
  readonly #storeManagerPersistenceOutputPort: StoreManagerPersistenceOutputPort;

  constructor(
    @inject(storeManagerPersistenceOutputPortIdentifier)
    storeManagerPersistenceOutputPort: StoreManagerPersistenceOutputPort,
  ) {
    this.#storeManagerPersistenceOutputPort = storeManagerPersistenceOutputPort;
  }

  public async handle(query: StoreManagerFindQuery): Promise<StoreManager[]> {
    return this.#storeManagerPersistenceOutputPort.findMany(query);
  }
}
