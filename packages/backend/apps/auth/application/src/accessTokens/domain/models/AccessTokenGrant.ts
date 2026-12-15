import { type UserWithEmailVerification } from '../../../users/domain/models/UserWithEmailVerification.js';

export interface AccessTokenGrant {
  accessToken: string;
  expiresAt: Date;
  user: UserWithEmailVerification;
}
