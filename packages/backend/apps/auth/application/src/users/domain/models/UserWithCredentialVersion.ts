import { type UserWithEmailVerification } from './UserWithEmailVerification.js';

export interface UserWithCredentialVersion extends UserWithEmailVerification {
  credentialVersion: number;
}
