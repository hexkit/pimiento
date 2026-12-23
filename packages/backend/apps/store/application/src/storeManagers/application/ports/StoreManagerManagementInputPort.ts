import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { StoreFindQuery } from '../../../stores/application/models/StoreFindQuery.js';
import { StoreNotFoundError } from '../../../stores/application/models/StoreNotFoundError.js';
import { type Store } from '../../../stores/domain/models/Store.js';
import { type StoreManager } from '../../domain/models/StoreManager.js';
import { AddStoreManagerCommand } from '../models/AddStoreManagerCommand.js';
import { RemoveStoreManagerCommand } from '../models/RemoveStoreManagerCommand.js';
import { StoreManagerFindQuery } from '../models/StoreManagerFindQuery.js';
import { UserNotFoundError } from '../models/UserNotFoundError.js';

@injectable()
export class StoreManagerManagementInputPort {
  readonly #commandBus: CommandBus;
  readonly #queryBus: QueryBus;

  constructor(
    @inject(commandBusIdentifier)
    commandBus: CommandBus,
    @inject(queryBusIdentifier)
    queryBus: QueryBus,
  ) {
    this.#commandBus = commandBus;
    this.#queryBus = queryBus;
  }

  public async add(storeManager: StoreManager): Promise<StoreManager> {
    await this.#commandBus.send(
      new AddStoreManagerCommand(storeManager.storeId, storeManager.userId),
    );

    const userId: string = storeManager.userId.toLowerCase();
    const addedManager: StoreManager | undefined = (
      await this.list(storeManager.storeId)
    ).find((manager: StoreManager): boolean => manager.userId === userId);

    if (addedManager === undefined) {
      throw new UserNotFoundError();
    }

    return addedManager;
  }

  public async list(storeId: string): Promise<StoreManager[]> {
    const [store]: Store[] = await this.#queryBus.send<Store[]>(
      new StoreFindQuery({
        filters: {
          ids: [storeId],
        },
      }),
    );

    if (store === undefined) {
      throw new StoreNotFoundError();
    }

    return this.#queryBus.send<StoreManager[]>(
      new StoreManagerFindQuery({
        filters: {
          storeIds: [store.id],
        },
      }),
    );
  }

  public async remove(storeManager: StoreManager): Promise<void> {
    await this.#commandBus.send(
      new RemoveStoreManagerCommand(storeManager.storeId, storeManager.userId),
    );
  }
}
