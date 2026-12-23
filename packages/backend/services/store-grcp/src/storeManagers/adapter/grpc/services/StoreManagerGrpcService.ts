import 'reflect-metadata';

import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import { readRepeatedFilter } from '@pimiento/backend-grpc';
import {
  type StoreManager,
  type StoreManagerFindQuery,
  StoreManagerManagementInputPort,
} from '@pimiento/backend-store-application';
import {
  type AddStoreManagerRequest,
  type AddStoreManagerResponse,
  type FindManyStoreManagerResponse,
  type FindOneStoreManagerResponse,
  type RemoveStoreManagerRequest,
  type RemoveStoreManagerResponse,
  type StoreManager as StoreManagerMessage,
  type StoreManagerFindQuery as StoreManagerFindQueryMessage,
  StoreManagerServiceService,
} from '@pimiento/backend-store-store-grpc';
import { inject } from 'inversify';

import { StoreGrpcErrorFilter } from '../../../../stores/adapter/grpc/filters/StoreGrpcErrorFilter.js';

@Service(StoreManagerServiceService)
@UseErrorFilter(StoreGrpcErrorFilter)
export class StoreManagerGrpcService {
  readonly #storeManagerManagementInputPort: StoreManagerManagementInputPort;

  constructor(
    @inject(StoreManagerManagementInputPort)
    storeManagerManagementInputPort: StoreManagerManagementInputPort,
  ) {
    this.#storeManagerManagementInputPort = storeManagerManagementInputPort;
  }

  @RPC('add')
  public async add(call: {
    request: AddStoreManagerRequest;
  }): Promise<AddStoreManagerResponse> {
    const manager: StoreManager =
      await this.#storeManagerManagementInputPort.add({
        storeId: call.request.storeId,
        userId: call.request.userId,
      });

    return {
      manager: this.#toStoreManagerMessage(manager),
    };
  }

  @RPC('findMany')
  public async findMany(call: {
    request: StoreManagerFindQueryMessage;
  }): Promise<FindManyStoreManagerResponse> {
    const storeManagers: StoreManager[] =
      await this.#storeManagerManagementInputPort.findMany(
        this.#toStoreManagerFindQuery(call.request),
      );

    return {
      managers: storeManagers.map(
        (storeManager: StoreManager): StoreManagerMessage =>
          this.#toStoreManagerMessage(storeManager),
      ),
    };
  }

  @RPC('findOne')
  public async findOne(call: {
    request: StoreManagerFindQueryMessage;
  }): Promise<FindOneStoreManagerResponse> {
    const storeManager: StoreManager | null =
      await this.#storeManagerManagementInputPort.findOne(
        this.#toStoreManagerFindQuery(call.request),
      );

    if (storeManager === null) {
      return {};
    }

    return {
      manager: this.#toStoreManagerMessage(storeManager),
    };
  }

  @RPC('remove')
  public async remove(call: {
    request: RemoveStoreManagerRequest;
  }): Promise<RemoveStoreManagerResponse> {
    await this.#storeManagerManagementInputPort.remove({
      storeId: call.request.storeId,
      userId: call.request.userId,
    });

    return {};
  }

  #toStoreManagerFindQuery(
    query: StoreManagerFindQueryMessage,
  ): StoreManagerFindQuery {
    return {
      filters: {
        storeIds: readRepeatedFilter(query.filters?.storeIds),
        userIds: readRepeatedFilter(query.filters?.userIds),
      },
    };
  }

  #toStoreManagerMessage(manager: StoreManager): StoreManagerMessage {
    return {
      storeId: manager.storeId,
      userId: manager.userId,
    };
  }
}
