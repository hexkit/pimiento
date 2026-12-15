import { type UserWithCredentialVersion } from '../../domain/models/UserWithCredentialVersion.js';

export interface PasswordCredential {
  passwordHash: string;
  user: UserWithCredentialVersion;
}
