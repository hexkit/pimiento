import { type ServiceIdentifier } from 'inversify';

export const storeDirectoryOutputPortIdentifier: ServiceIdentifier<StoreDirectoryOutputPort> =
  Symbol.for('fulfillment.StoreDirectoryOutputPort');

export interface StoreDirectoryOutputPort {
  findExisting(ids: readonly string[]): Promise<string[]>;
}
