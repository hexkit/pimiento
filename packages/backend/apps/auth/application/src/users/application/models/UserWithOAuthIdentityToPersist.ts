import { type OAuthIdentity } from '../../domain/models/OAuthIdentity.js';
import { type UserRole } from '../../domain/models/UserRole.js';

export interface UserWithOAuthIdentityToPersist {
  email: string;
  id: string;
  identity: OAuthIdentity;
  roles: readonly UserRole[];
}
