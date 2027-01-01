import { type ServiceIdentifier } from 'inversify';

export const storeDirectoryOutputPortIdentifier: ServiceIdentifier<StoreDirectoryOutputPort> =
  Symbol.for('cart.StoreDirectoryOutputPort');

export interface StoreDirectoryOutputPort {
  findExisting(ids: readonly string[], deadline: Date): Promise<string[]>;
}
