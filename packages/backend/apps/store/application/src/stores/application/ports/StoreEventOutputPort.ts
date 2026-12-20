import { type ServiceIdentifier } from 'inversify';

export const storeEventOutputPortIdentifier: ServiceIdentifier<StoreEventOutputPort> =
  Symbol.for('store.StoreEventOutputPort');

export interface StoreEventOutputPort {
  publishCreated(storeIds: readonly string[]): Promise<void>;
  publishDeleted(storeIds: readonly string[]): Promise<void>;
}
