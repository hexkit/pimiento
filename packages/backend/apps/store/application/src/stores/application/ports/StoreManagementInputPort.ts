import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { type Store } from '../../domain/models/Store.js';
import { CreateStoreCommand } from '../models/CreateStoreCommand.js';
import { DeleteStoreCommand } from '../models/DeleteStoreCommand.js';
import { StoreFindQuery } from '../models/StoreFindQuery.js';
import { StoreNotFoundError } from '../models/StoreNotFoundError.js';
import { StoreSearchQuery } from '../models/StoreSearchQuery.js';
import { type StoreToCreate } from '../models/StoreToCreate.js';
import { type StoreToUpdate } from '../models/StoreToUpdate.js';
import { UpdateStoreCommand } from '../models/UpdateStoreCommand.js';
import { UuidV4Generator } from '../services/UuidV4Generator.js';

@injectable()
export class StoreManagementInputPort {
  readonly #commandBus: CommandBus;
  readonly #queryBus: QueryBus;
  readonly #uuidV4Generator: UuidV4Generator;

  constructor(
    @inject(commandBusIdentifier)
    commandBus: CommandBus,
    @inject(queryBusIdentifier)
    queryBus: QueryBus,
    @inject(UuidV4Generator)
    uuidV4Generator: UuidV4Generator,
  ) {
    this.#commandBus = commandBus;
    this.#queryBus = queryBus;
    this.#uuidV4Generator = uuidV4Generator;
  }

  public async create(store: StoreToCreate): Promise<Store> {
    const id: string = this.#uuidV4Generator.generate();

    await this.#commandBus.send(new CreateStoreCommand(id, store.name));

    return this.findById(id);
  }

  public async delete(id: string): Promise<void> {
    await this.#commandBus.send(new DeleteStoreCommand(id));
  }

  public async findById(id: string): Promise<Store> {
    const stores: Store[] = await this.findMany([id]);
    const store: Store | undefined = stores.at(0);

    if (store === undefined) {
      throw new StoreNotFoundError();
    }

    return store;
  }

  public async findMany(ids: readonly string[]): Promise<Store[]> {
    return this.#queryBus.send<Store[]>(new StoreFindQuery({ ids }));
  }

  public async search(properties: Partial<StoreSearchQuery>): Promise<Store[]> {
    return this.#queryBus.send<Store[]>(new StoreSearchQuery(properties));
  }

  public async update(store: StoreToUpdate): Promise<Store> {
    await this.#commandBus.send(new UpdateStoreCommand(store.id, store.name));

    return this.findById(store.id);
  }
}
