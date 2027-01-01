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

interface StoreOwned {
  storeId: string;
}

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

  public async resolve<TItem extends StoreOwned>(
    items: readonly TItem[],
    deadline: Date,
  ): Promise<TItem[]> {
    const resolvedItems: TItem[] = items.map((item: TItem): TItem => ({
      ...item,
      storeId: this.#normalizeStoreId(item.storeId),
    }));

    await this.#referenceStores(
      [...new Set(resolvedItems.map((item: TItem): string => item.storeId))],
      deadline,
    );

    return resolvedItems;
  }

  #normalizeStoreId(storeId: string): string {
    const normalizedStoreId: string | undefined =
      this.#storeEntityRefService.normalizeId(storeId);

    if (normalizedStoreId === undefined) {
      throw new StoreNotFoundError();
    }

    return normalizedStoreId;
  }

  async #referenceStores(
    storeIds: readonly string[],
    deadline: Date,
  ): Promise<void> {
    const referencedIds: string[] =
      await this.#storeEntityRefPersistenceOutputPort.findMany({
        filters: { ids: storeIds },
      });
    const unreferencedIds: string[] = storeIds.filter(
      (storeId: string): boolean => !referencedIds.includes(storeId),
    );

    if (unreferencedIds.length === 0) {
      return;
    }

    const existingIds: string[] =
      await this.#storeDirectoryOutputPort.findExisting(
        unreferencedIds,
        deadline,
      );

    this.#assertAllIncluded(unreferencedIds, existingIds);

    const addedIds: string[] =
      await this.#storeEntityRefPersistenceOutputPort.add(unreferencedIds);

    this.#assertAllIncluded(unreferencedIds, addedIds);
  }

  #assertAllIncluded(
    storeIds: readonly string[],
    foundIds: readonly string[],
  ): void {
    if (
      storeIds.some((storeId: string): boolean => !foundIds.includes(storeId))
    ) {
      throw new StoreNotFoundError();
    }
  }
}
