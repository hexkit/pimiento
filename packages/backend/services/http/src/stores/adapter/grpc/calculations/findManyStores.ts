import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type FindManyStoreResponse,
  type Store,
  type StoreServiceClient,
} from '@pimiento/backend-store-store-grpc';

import { STORE_GRPC_TIMEOUT_MILLISECONDS } from '../data/storeGrpcTimeoutMilliseconds.js';

export async function findManyStores(
  storeServiceClient: StoreServiceClient,
  ids: ReadonlySet<string>,
): Promise<Store[]> {
  if (ids.size === 0) {
    return [];
  }

  const response: FindManyStoreResponse = await callGrpcUnary(
    storeServiceClient.findMany.bind(storeServiceClient),
    { filters: { ids: [...ids] } },
    STORE_GRPC_TIMEOUT_MILLISECONDS,
  );

  return response.stores;
}
