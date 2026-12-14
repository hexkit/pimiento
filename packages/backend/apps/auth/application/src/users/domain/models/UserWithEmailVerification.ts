import { type User } from './User.js';

export interface UserWithEmailVerification extends User {
  emailVerified: boolean;
}
