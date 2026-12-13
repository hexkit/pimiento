import { type User } from '../../domain/models/User.js';

export interface PasswordCredential {
  passwordHash: string;
  user: User;
}
