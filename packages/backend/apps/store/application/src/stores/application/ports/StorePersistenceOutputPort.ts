import { type ServiceIdentifier } from 'inversify';

import { type Store } from '../../domain/models/Store.js';
import { type StoreFindQuery } from '../models/StoreFindQuery.js';

export const storePersistenceOutputPortIdentifier: ServiceIdentifier<StorePersistenceOutputPort> =
  Symbol.for('store.StorePersistenceOutputPort');

export interface StorePersistenceOutputPort {
  create(store: Store): Promise<void>;
  delete(id: string): Promise<void>;
  findMany(query: StoreFindQuery): Promise<Store[]>;
  findOne(query: StoreFindQuery): Promise<Store | null>;
  update(store: Store): Promise<void>;
}
