import { type ServiceIdentifier } from 'inversify';

import { type StoreManager } from '../../domain/models/StoreManager.js';

export const storeManagerPersistenceOutputPortIdentifier: ServiceIdentifier<StoreManagerPersistenceOutputPort> =
  Symbol.for('store.StoreManagerPersistenceOutputPort');

export interface StoreManagerPersistenceOutputPort {
  add(storeManager: StoreManager): Promise<void>;
  findByStoreId(storeId: string): Promise<StoreManager[]>;
  remove(storeManager: StoreManager): Promise<void>;
}
