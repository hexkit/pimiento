import { type ServiceIdentifier } from 'inversify';

import { type OAuthIdentity } from '../../domain/models/OAuthIdentity.js';
import { type UserWithCredentialVersion } from '../../domain/models/UserWithCredentialVersion.js';
import { type UserFindQuery } from '../models/UserFindQuery.js';
import { type UserWithOAuthIdentityToPersist } from '../models/UserWithOAuthIdentityToPersist.js';
import { type UserWithPasswordToPersist } from '../models/UserWithPasswordToPersist.js';

export const userPersistenceOutputPortIdentifier: ServiceIdentifier<UserPersistenceOutputPort> =
  Symbol.for('auth.UserPersistenceOutputPort');

export interface UserPersistenceOutputPort {
  createWithOAuthIdentity(user: UserWithOAuthIdentityToPersist): Promise<void>;
  createWithPassword(user: UserWithPasswordToPersist): Promise<void>;
  deleteMany(ids: readonly string[]): Promise<string[]>;
  findMany(query: UserFindQuery): Promise<UserWithCredentialVersion[]>;
  findOne(query: UserFindQuery): Promise<UserWithCredentialVersion | null>;
  linkOAuthIdentity(userId: string, identity: OAuthIdentity): Promise<void>;
  replaceEmailVerificationToken(
    userId: string,
    tokenHash: string,
    expiresAt: Date,
  ): Promise<void>;
  replacePasswordResetToken(
    userId: string,
    tokenHash: string,
    expiresAt: Date,
  ): Promise<void>;
  resetPassword(
    tokenHash: string,
    passwordHash: string,
    now: Date,
  ): Promise<boolean>;
  setPassword(userId: string, passwordHash: string): Promise<void>;
  takeOverWithOAuthIdentity(
    userId: string,
    identity: OAuthIdentity,
  ): Promise<boolean>;
  verifyEmail(tokenHash: string, now: Date): Promise<boolean>;
}
