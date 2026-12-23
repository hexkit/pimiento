import { type ServiceIdentifier } from 'inversify';

import { type UserEntityRefFindQuery } from '../models/UserEntityRefFindQuery.js';

export const userEntityRefPersistenceOutputPortIdentifier: ServiceIdentifier<UserEntityRefPersistenceOutputPort> =
  Symbol.for('store.UserEntityRefPersistenceOutputPort');

export interface UserEntityRefPersistenceOutputPort {
  add(ids: readonly string[]): Promise<string[]>;
  findMany(query: UserEntityRefFindQuery): Promise<string[]>;
  findOne(query: UserEntityRefFindQuery): Promise<string | null>;
  remove(ids: readonly string[]): Promise<void>;
}
