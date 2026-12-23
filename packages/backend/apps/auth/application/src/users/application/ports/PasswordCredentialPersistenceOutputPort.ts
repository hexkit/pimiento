import { type ServiceIdentifier } from 'inversify';

import { type PasswordCredential } from '../models/PasswordCredential.js';
import { type PasswordCredentialFindQuery } from '../models/PasswordCredentialFindQuery.js';

export const passwordCredentialPersistenceOutputPortIdentifier: ServiceIdentifier<PasswordCredentialPersistenceOutputPort> =
  Symbol.for('auth.PasswordCredentialPersistenceOutputPort');

export interface PasswordCredentialPersistenceOutputPort {
  findMany(query: PasswordCredentialFindQuery): Promise<PasswordCredential[]>;
  findOne(
    query: PasswordCredentialFindQuery,
  ): Promise<PasswordCredential | null>;
}
