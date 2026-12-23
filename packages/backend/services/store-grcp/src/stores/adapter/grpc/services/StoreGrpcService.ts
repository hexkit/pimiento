import 'reflect-metadata';

import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import { buildPagination } from '@pimiento/backend-common';
import { readRepeatedFilter } from '@pimiento/backend-grpc';
import {
  type Store,
  type StoreFindQuery,
  StoreManagementInputPort,
} from '@pimiento/backend-store-application';
import {
  type CreateStoreRequest,
  type CreateStoreResponse,
  type DeleteStoreRequest,
  type DeleteStoreResponse,
  type FindManyStoreResponse,
  type FindOneStoreResponse,
  type Store as StoreMessage,
  type StoreFindQuery as StoreFindQueryMessage,
  StoreServiceService,
  type UpdateStoreRequest,
  type UpdateStoreResponse,
} from '@pimiento/backend-store-store-grpc';
import { inject } from 'inversify';

import { StoreGrpcErrorFilter } from '../filters/StoreGrpcErrorFilter.js';

@Service(StoreServiceService)
@UseErrorFilter(StoreGrpcErrorFilter)
export class StoreGrpcService {
  readonly #storeManagementInputPort: StoreManagementInputPort;

  constructor(
    @inject(StoreManagementInputPort)
    storeManagementInputPort: StoreManagementInputPort,
  ) {
    this.#storeManagementInputPort = storeManagementInputPort;
  }

  @RPC('create')
  public async create(call: {
    request: CreateStoreRequest;
  }): Promise<CreateStoreResponse> {
    const store: Store = await this.#storeManagementInputPort.create({
      name: call.request.name,
    });

    return {
      store: this.#toStoreMessage(store),
    };
  }

  @RPC('delete')
  public async delete(call: {
    request: DeleteStoreRequest;
  }): Promise<DeleteStoreResponse> {
    await this.#storeManagementInputPort.delete(call.request.id);

    return {};
  }

  @RPC('findMany')
  public async findMany(call: {
    request: StoreFindQueryMessage;
  }): Promise<FindManyStoreResponse> {
    const stores: Store[] = await this.#storeManagementInputPort.findMany(
      this.#toStoreFindQuery(call.request),
    );

    return {
      stores: stores.map((store: Store): StoreMessage =>
        this.#toStoreMessage(store),
      ),
    };
  }

  @RPC('findOne')
  public async findOne(call: {
    request: StoreFindQueryMessage;
  }): Promise<FindOneStoreResponse> {
    const store: Store | null = await this.#storeManagementInputPort.findOne(
      this.#toStoreFindQuery(call.request),
    );

    if (store === null) {
      return {};
    }

    return {
      store: this.#toStoreMessage(store),
    };
  }

  @RPC('update')
  public async update(call: {
    request: UpdateStoreRequest;
  }): Promise<UpdateStoreResponse> {
    const store: Store = await this.#storeManagementInputPort.update({
      id: call.request.id,
      name: call.request.name,
    });

    return {
      store: this.#toStoreMessage(store),
    };
  }

  #toStoreFindQuery(query: StoreFindQueryMessage): StoreFindQuery {
    return {
      filters: {
        ids: readRepeatedFilter(query.filters?.ids),
        nameLike: query.filters?.nameLike,
      },
      pagination:
        query.pagination === undefined
          ? undefined
          : buildPagination(query.pagination),
    };
  }

  #toStoreMessage(store: Store): StoreMessage {
    return {
      id: store.id,
      name: store.name,
    };
  }
}
