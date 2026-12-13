import { type ServiceIdentifier } from 'inversify';

import { type OAuthIdentity } from '../../domain/models/OAuthIdentity.js';
import { type User } from '../../domain/models/User.js';
import { type PasswordCredential } from '../models/PasswordCredential.js';
import { type UserWithOAuthIdentityToPersist } from '../models/UserWithOAuthIdentityToPersist.js';
import { type UserWithPasswordToPersist } from '../models/UserWithPasswordToPersist.js';

export const userPersistenceOutputPortIdentifier: ServiceIdentifier<UserPersistenceOutputPort> =
  Symbol.for('auth.UserPersistenceOutputPort');

export interface UserPersistenceOutputPort {
  createWithOAuthIdentity(user: UserWithOAuthIdentityToPersist): Promise<void>;
  createWithPassword(user: UserWithPasswordToPersist): Promise<void>;
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  findByOAuthIdentity(issuer: string, subject: string): Promise<User | null>;
  findPasswordCredentialByEmail(
    email: string,
  ): Promise<PasswordCredential | null>;
  linkOAuthIdentity(userId: string, identity: OAuthIdentity): Promise<void>;
  setPassword(userId: string, passwordHash: string): Promise<void>;
}
