import 'reflect-metadata';

import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import {
  type StoreManager,
  StoreManagerManagementInputPort,
} from '@pimiento/backend-store-application';
import {
  type AddStoreManagerRequest,
  type AddStoreManagerResponse,
  type ListStoreManagersRequest,
  type ListStoreManagersResponse,
  type RemoveStoreManagerRequest,
  type RemoveStoreManagerResponse,
  type StoreManager as StoreManagerMessage,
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

  @RPC('list')
  public async list(call: {
    request: ListStoreManagersRequest;
  }): Promise<ListStoreManagersResponse> {
    const managers: StoreManager[] =
      await this.#storeManagerManagementInputPort.list(call.request.storeId);

    return {
      managers: managers.map((manager: StoreManager): StoreManagerMessage =>
        this.#toStoreManagerMessage(manager),
      ),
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

  #toStoreManagerMessage(manager: StoreManager): StoreManagerMessage {
    return {
      storeId: manager.storeId,
      userId: manager.userId,
    };
  }
}
