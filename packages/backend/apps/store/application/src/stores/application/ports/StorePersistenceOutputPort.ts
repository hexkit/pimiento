import { type ServiceIdentifier } from 'inversify';

import { type Store } from '../../domain/models/Store.js';

export const storePersistenceOutputPortIdentifier: ServiceIdentifier<StorePersistenceOutputPort> =
  Symbol.for('store.StorePersistenceOutputPort');

export interface StorePersistenceOutputPort {
  create(store: Store): Promise<void>;
  delete(id: string): Promise<void>;
  findByIds(ids: readonly string[]): Promise<Store[]>;
  update(store: Store): Promise<void>;
}
