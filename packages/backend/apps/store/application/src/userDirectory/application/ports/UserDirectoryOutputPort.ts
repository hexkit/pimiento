import { type ServiceIdentifier } from 'inversify';

export const userDirectoryOutputPortIdentifier: ServiceIdentifier<UserDirectoryOutputPort> =
  Symbol.for('store.UserDirectoryOutputPort');

export interface UserDirectoryOutputPort {
  findExisting(ids: readonly string[]): Promise<string[]>;
}
