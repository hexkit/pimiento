import 'reflect-metadata';

import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type FindManyStoreResponse,
  type Store,
  type StoreFindQuery,
  StoreServiceClient,
} from '@pimiento/backend-store-store-grpc';
import { inject, injectable } from 'inversify';

import { calculateRemainingMilliseconds } from '../../../../deadlines/application/calculations/calculateRemainingMilliseconds.js';
import { StoreDirectoryUnavailableError } from '../../../application/models/StoreDirectoryUnavailableError.js';
import { type StoreDirectoryOutputPort } from '../../../application/ports/StoreDirectoryOutputPort.js';

@injectable()
export class StoreDirectoryGrpcAdapter implements StoreDirectoryOutputPort {
  readonly #storeServiceClient: StoreServiceClient;

  constructor(
    @inject(StoreServiceClient)
    storeServiceClient: StoreServiceClient,
  ) {
    this.#storeServiceClient = storeServiceClient;
  }

  public async findExisting(
    ids: readonly string[],
    deadline: Date,
  ): Promise<string[]> {
    if (ids.length === 0) {
      return [];
    }

    let response: FindManyStoreResponse;

    try {
      response = await callGrpcUnary<StoreFindQuery, FindManyStoreResponse>(
        this.#storeServiceClient.findMany.bind(this.#storeServiceClient),
        { filters: { ids: [...ids] } },
        calculateRemainingMilliseconds(deadline),
      );
    } catch (error: unknown) {
      throw new StoreDirectoryUnavailableError(error);
    }

    return response.stores.map((store: Store): string => store.id);
  }
}
