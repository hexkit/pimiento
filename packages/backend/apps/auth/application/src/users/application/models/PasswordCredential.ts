import { type UserWithEmailVerification } from '../../domain/models/UserWithEmailVerification.js';

export interface PasswordCredential {
  passwordHash: string;
  user: UserWithEmailVerification;
}
