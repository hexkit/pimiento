import { type Store } from '@pimiento/backend-http';

import { type StoreManagerProfile } from './StoreManagerProfile.ts';

export interface StoreAdministration {
  managers: readonly StoreManagerProfile[] | undefined;
  store: Store;
}
