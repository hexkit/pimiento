import 'reflect-metadata';

import { inject, injectable } from 'inversify';

import { StoreNotFoundError } from '../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import {
  type StoreEntityRefPersistenceOutputPort,
  storeEntityRefPersistenceOutputPortIdentifier,
} from '../../../storeEntityRefs/application/ports/StoreEntityRefPersistenceOutputPort.js';
import { StoreEntityRefService } from '../../../storeEntityRefs/domain/services/StoreEntityRefService.js';
import {
  type StoreDirectoryOutputPort,
  storeDirectoryOutputPortIdentifier,
} from '../ports/StoreDirectoryOutputPort.js';

@injectable()
export class StoreReferenceResolver {
  readonly #storeDirectoryOutputPort: StoreDirectoryOutputPort;
  readonly #storeEntityRefPersistenceOutputPort: StoreEntityRefPersistenceOutputPort;
  readonly #storeEntityRefService: StoreEntityRefService =
    new StoreEntityRefService();

  constructor(
    @inject(storeDirectoryOutputPortIdentifier)
    storeDirectoryOutputPort: StoreDirectoryOutputPort,
    @inject(storeEntityRefPersistenceOutputPortIdentifier)
    storeEntityRefPersistenceOutputPort: StoreEntityRefPersistenceOutputPort,
  ) {
    this.#storeDirectoryOutputPort = storeDirectoryOutputPort;
    this.#storeEntityRefPersistenceOutputPort =
      storeEntityRefPersistenceOutputPort;
  }

  public async resolve(storeId: string): Promise<string> {
    const normalizedStoreId: string | undefined =
      this.#storeEntityRefService.normalizeId(storeId);

    if (normalizedStoreId === undefined) {
      throw new StoreNotFoundError();
    }

    await this.#referenceStore(normalizedStoreId);

    return normalizedStoreId;
  }

  async #referenceStore(storeId: string): Promise<void> {
    const referencedId: string | null =
      await this.#storeEntityRefPersistenceOutputPort.findOne({
        filters: { ids: [storeId] },
      });

    if (referencedId !== null) {
      return;
    }

    this.#assertIncluded(
      storeId,
      await this.#storeDirectoryOutputPort.findExisting([storeId]),
    );
    this.#assertIncluded(
      storeId,
      await this.#storeEntityRefPersistenceOutputPort.add([storeId]),
    );
  }

  #assertIncluded(storeId: string, foundIds: readonly string[]): void {
    if (!foundIds.includes(storeId)) {
      throw new StoreNotFoundError();
    }
  }
}
