import { type Store as HttpStore } from '@pimiento/backend-http';
import { type Store } from '@pimiento/backend-store-store-grpc';

export interface StoreResponse {
  store?: Store | undefined;
}

export function buildHttpStore(response: StoreResponse): HttpStore {
  if (response.store === undefined) {
    throw new Error('The store service answered without a store');
  }

  return {
    id: response.store.id,
    name: response.store.name,
  };
}
