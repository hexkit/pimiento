import { type Store as HttpStore } from '@pimiento/backend-http';
import { type Store } from '@pimiento/backend-store-application';

export function buildHttpStore(store: Store): HttpStore {
  return {
    id: store.id,
    name: store.name,
  };
}
