import { type ServiceIdentifier } from 'inversify';

export const userEntityRefPersistenceOutputPortIdentifier: ServiceIdentifier<UserEntityRefPersistenceOutputPort> =
  Symbol.for('store.UserEntityRefPersistenceOutputPort');

export interface UserEntityRefPersistenceOutputPort {
  add(ids: readonly string[]): Promise<string[]>;
  find(ids: readonly string[]): Promise<string[]>;
  remove(ids: readonly string[]): Promise<void>;
}
