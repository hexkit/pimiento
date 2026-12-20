import { type ServiceIdentifier } from 'inversify';

import { type OAuthIdentity } from '../../domain/models/OAuthIdentity.js';
import { type UserWithCredentialVersion } from '../../domain/models/UserWithCredentialVersion.js';
import { type PasswordCredential } from '../models/PasswordCredential.js';
import { type UserFindCriteria } from '../models/UserFindCriteria.js';
import { type UserWithOAuthIdentityToPersist } from '../models/UserWithOAuthIdentityToPersist.js';
import { type UserWithPasswordToPersist } from '../models/UserWithPasswordToPersist.js';

export const userPersistenceOutputPortIdentifier: ServiceIdentifier<UserPersistenceOutputPort> =
  Symbol.for('auth.UserPersistenceOutputPort');

export interface UserPersistenceOutputPort {
  createWithOAuthIdentity(user: UserWithOAuthIdentityToPersist): Promise<void>;
  createWithPassword(user: UserWithPasswordToPersist): Promise<void>;
  deleteMany(ids: readonly string[]): Promise<string[]>;
  find(criteria: UserFindCriteria): Promise<UserWithCredentialVersion[]>;
  findByEmail(email: string): Promise<UserWithCredentialVersion | null>;
  findById(id: string): Promise<UserWithCredentialVersion | null>;
  findByOAuthIdentity(
    issuer: string,
    subject: string,
  ): Promise<UserWithCredentialVersion | null>;
  findPasswordCredentialByEmail(
    email: string,
  ): Promise<PasswordCredential | null>;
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
