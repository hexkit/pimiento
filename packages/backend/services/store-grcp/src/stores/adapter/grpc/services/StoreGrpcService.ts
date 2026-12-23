import 'reflect-metadata';

import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import { buildPagination } from '@pimiento/backend-common';
import {
  type Store,
  StoreManagementInputPort,
} from '@pimiento/backend-store-application';
import {
  type CreateStoreRequest,
  type CreateStoreResponse,
  type DeleteStoreRequest,
  type DeleteStoreResponse,
  type FindStoreRequest,
  type FindStoreResponse,
  type GetStoreRequest,
  type GetStoreResponse,
  type SearchStoresRequest,
  type SearchStoresResponse,
  type Store as StoreMessage,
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

  @RPC('find')
  public async find(call: {
    request: FindStoreRequest;
  }): Promise<FindStoreResponse> {
    const stores: Store[] = await this.#storeManagementInputPort.findMany({
      filters: {
        ids: call.request.ids,
      },
      pagination: undefined,
    });

    return {
      stores: stores.map((store: Store): StoreMessage =>
        this.#toStoreMessage(store),
      ),
    };
  }

  @RPC('get')
  public async get(call: {
    request: GetStoreRequest;
  }): Promise<GetStoreResponse> {
    const store: Store = await this.#storeManagementInputPort.findById(
      call.request.id,
    );

    return {
      store: this.#toStoreMessage(store),
    };
  }

  @RPC('search')
  public async search(call: {
    request: SearchStoresRequest;
  }): Promise<SearchStoresResponse> {
    const stores: Store[] = await this.#storeManagementInputPort.findMany({
      filters: {
        nameLike: call.request.nameLike,
      },
      pagination: buildPagination(call.request),
    });

    return {
      stores: stores.map((store: Store): StoreMessage =>
        this.#toStoreMessage(store),
      ),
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

  #toStoreMessage(store: Store): StoreMessage {
    return {
      id: store.id,
      name: store.name,
    };
  }
}
