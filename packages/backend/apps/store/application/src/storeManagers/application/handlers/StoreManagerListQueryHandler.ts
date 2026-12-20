import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { type StoreManager } from '../../domain/models/StoreManager.js';
import { StoreManagerListQuery } from '../models/StoreManagerListQuery.js';
import {
  type StoreManagerPersistenceOutputPort,
  storeManagerPersistenceOutputPortIdentifier,
} from '../ports/StoreManagerPersistenceOutputPort.js';
import { ExistingStoreIdResolver } from '../services/ExistingStoreIdResolver.js';

@QueryHandler({
  query: StoreManagerListQuery,
})
@injectable()
export class StoreManagerListQueryHandler implements CqrsQueryHandler<
  StoreManagerListQuery,
  StoreManager[]
> {
  readonly #existingStoreIdResolver: ExistingStoreIdResolver;
  readonly #storeManagerPersistenceOutputPort: StoreManagerPersistenceOutputPort;

  constructor(
    @inject(ExistingStoreIdResolver)
    existingStoreIdResolver: ExistingStoreIdResolver,
    @inject(storeManagerPersistenceOutputPortIdentifier)
    storeManagerPersistenceOutputPort: StoreManagerPersistenceOutputPort,
  ) {
    this.#existingStoreIdResolver = existingStoreIdResolver;
    this.#storeManagerPersistenceOutputPort = storeManagerPersistenceOutputPort;
  }

  public async handle(query: StoreManagerListQuery): Promise<StoreManager[]> {
    const storeId: string = await this.#existingStoreIdResolver.resolve(
      query.storeId,
    );

    return this.#storeManagerPersistenceOutputPort.findByStoreId(storeId);
  }
}
