import { type ServiceIdentifier } from 'inversify';

import { type AccessTokenRecord } from '../models/AccessTokenRecord.js';

export const accessTokenPersistenceOutputPortIdentifier: ServiceIdentifier<AccessTokenPersistenceOutputPort> =
  Symbol.for('auth.AccessTokenPersistenceOutputPort');

export interface AccessTokenPersistenceOutputPort {
  find(tokenHash: string): Promise<AccessTokenRecord | null>;
  issue(
    tokenHash: string,
    record: AccessTokenRecord,
    expiresAt: Date,
  ): Promise<void>;
  revoke(tokenHash: string): Promise<void>;
}
