import { type ServiceIdentifier } from 'inversify';

export const userDirectoryOutputPortIdentifier: ServiceIdentifier<UserDirectoryOutputPort> =
  Symbol.for('cart.UserDirectoryOutputPort');

export interface UserDirectoryOutputPort {
  findExisting(ids: readonly string[], deadline: Date): Promise<string[]>;
}
