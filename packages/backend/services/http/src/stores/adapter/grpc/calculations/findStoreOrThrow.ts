import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type FindOneStoreResponse,
  type Store,
  type StoreServiceClient,
} from '@pimiento/backend-store-store-grpc';

import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { STORE_GRPC_TIMEOUT_MILLISECONDS } from '../data/storeGrpcTimeoutMilliseconds.js';

export async function findStoreOrThrow(
  storeServiceClient: StoreServiceClient,
  storeId: string,
): Promise<Store> {
  const response: FindOneStoreResponse = await callGrpcUnary(
    storeServiceClient.findOne.bind(storeServiceClient),
    { filters: { ids: [storeId] } },
    STORE_GRPC_TIMEOUT_MILLISECONDS,
  );

  if (response.store === undefined) {
    throw new ProblemError('store-not-found');
  }

  return response.store;
}
