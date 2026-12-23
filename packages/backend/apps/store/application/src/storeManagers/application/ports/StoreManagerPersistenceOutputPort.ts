import { type ServiceIdentifier } from 'inversify';

import { type StoreManager } from '../../domain/models/StoreManager.js';
import { type StoreManagerFindQuery } from '../models/StoreManagerFindQuery.js';

export const storeManagerPersistenceOutputPortIdentifier: ServiceIdentifier<StoreManagerPersistenceOutputPort> =
  Symbol.for('store.StoreManagerPersistenceOutputPort');

export interface StoreManagerPersistenceOutputPort {
  add(storeManager: StoreManager): Promise<void>;
  findMany(query: StoreManagerFindQuery): Promise<StoreManager[]>;
  findOne(query: StoreManagerFindQuery): Promise<StoreManager | null>;
  remove(storeManager: StoreManager): Promise<void>;
}
