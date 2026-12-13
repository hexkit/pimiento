import { type OAuthIdentity } from './OAuthIdentity.js';
import { type UserRole } from './UserRole.js';

export interface User {
  email: string;
  id: string;
  oauthIdentities: readonly OAuthIdentity[];
  passwordSet: boolean;
  roles: readonly UserRole[];
}
