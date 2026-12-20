import { type ServiceIdentifier } from 'inversify';

export const storeEntityRefPersistenceOutputPortIdentifier: ServiceIdentifier<StoreEntityRefPersistenceOutputPort> =
  Symbol.for('fulfillment.StoreEntityRefPersistenceOutputPort');

export interface StoreEntityRefPersistenceOutputPort {
  add(ids: readonly string[]): Promise<string[]>;
  find(ids: readonly string[]): Promise<string[]>;
  remove(ids: readonly string[]): Promise<void>;
}
