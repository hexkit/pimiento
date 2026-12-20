import 'reflect-metadata';

import { inject, injectable } from 'inversify';

import { StoreNotFoundError } from '../../../stores/application/models/StoreNotFoundError.js';
import {
  type StorePersistenceOutputPort,
  storePersistenceOutputPortIdentifier,
} from '../../../stores/application/ports/StorePersistenceOutputPort.js';
import { type Store } from '../../../stores/domain/models/Store.js';
import { StoreService } from '../../../stores/domain/services/StoreService.js';

@injectable()
export class ExistingStoreIdResolver {
  readonly #storeService: StoreService = new StoreService();
  readonly #storePersistenceOutputPort: StorePersistenceOutputPort;

  constructor(
    @inject(storePersistenceOutputPortIdentifier)
    storePersistenceOutputPort: StorePersistenceOutputPort,
  ) {
    this.#storePersistenceOutputPort = storePersistenceOutputPort;
  }

  public async resolve(storeId: string): Promise<string> {
    const normalizedStoreId: string | undefined =
      this.#storeService.normalizeId(storeId);

    if (normalizedStoreId === undefined) {
      throw new StoreNotFoundError();
    }

    const stores: Store[] = await this.#storePersistenceOutputPort.findByIds([
      normalizedStoreId,
    ]);

    if (stores.length === 0) {
      throw new StoreNotFoundError();
    }

    return normalizedStoreId;
  }
}
