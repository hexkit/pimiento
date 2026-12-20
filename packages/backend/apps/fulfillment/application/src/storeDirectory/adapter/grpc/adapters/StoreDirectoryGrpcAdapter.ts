import 'reflect-metadata';

import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type FindStoreRequest,
  type FindStoreResponse,
  type Store,
  StoreServiceClient,
} from '@pimiento/backend-store-store-grpc';
import { inject, injectable } from 'inversify';

import { StoreDirectoryUnavailableError } from '../../../application/models/StoreDirectoryUnavailableError.js';
import { type StoreDirectoryOutputPort } from '../../../application/ports/StoreDirectoryOutputPort.js';

const FIND_DEADLINE_MILLISECONDS: number = 5000;

@injectable()
export class StoreDirectoryGrpcAdapter implements StoreDirectoryOutputPort {
  readonly #storeServiceClient: StoreServiceClient;

  constructor(
    @inject(StoreServiceClient)
    storeServiceClient: StoreServiceClient,
  ) {
    this.#storeServiceClient = storeServiceClient;
  }

  public async findExisting(ids: readonly string[]): Promise<string[]> {
    let response: FindStoreResponse;

    try {
      response = await callGrpcUnary<FindStoreRequest, FindStoreResponse>(
        this.#storeServiceClient.find.bind(this.#storeServiceClient),
        { ids: [...ids] },
        FIND_DEADLINE_MILLISECONDS,
      );
    } catch (error: unknown) {
      throw new StoreDirectoryUnavailableError(error);
    }

    return response.stores.map((store: Store): string => store.id);
  }
}
