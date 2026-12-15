import { type User } from '@pimiento/backend-http';

export interface Session {
  accessToken: string;
  expiresAt: string;
  user: User;
}
