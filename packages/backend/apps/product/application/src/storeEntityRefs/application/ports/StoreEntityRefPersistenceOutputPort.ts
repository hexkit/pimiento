import { type ServiceIdentifier } from 'inversify';

import { type StoreEntityRefFindQuery } from '../models/StoreEntityRefFindQuery.js';

export const storeEntityRefPersistenceOutputPortIdentifier: ServiceIdentifier<StoreEntityRefPersistenceOutputPort> =
  Symbol.for('product.StoreEntityRefPersistenceOutputPort');

export interface StoreEntityRefPersistenceOutputPort {
  add(ids: readonly string[]): Promise<string[]>;
  findMany(query: StoreEntityRefFindQuery): Promise<string[]>;
  findOne(query: StoreEntityRefFindQuery): Promise<string | null>;
  remove(ids: readonly string[]): Promise<void>;
}
