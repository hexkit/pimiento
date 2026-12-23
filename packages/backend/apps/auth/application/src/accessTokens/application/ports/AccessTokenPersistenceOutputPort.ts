import { type ServiceIdentifier } from 'inversify';

import { type AccessTokenFindQuery } from '../models/AccessTokenFindQuery.js';
import { type AccessTokenRecord } from '../models/AccessTokenRecord.js';

export const accessTokenPersistenceOutputPortIdentifier: ServiceIdentifier<AccessTokenPersistenceOutputPort> =
  Symbol.for('auth.AccessTokenPersistenceOutputPort');

export interface AccessTokenPersistenceOutputPort {
  findMany(query: AccessTokenFindQuery): Promise<AccessTokenRecord[]>;
  findOne(query: AccessTokenFindQuery): Promise<AccessTokenRecord | null>;
  issue(
    tokenHash: string,
    record: AccessTokenRecord,
    expiresAt: Date,
  ): Promise<void>;
  revoke(tokenHash: string): Promise<void>;
}
