import {
  type OAuthIdentity,
  type User,
} from '@pimiento/backend-auth-application';
import { type User as HttpUser } from '@pimiento/backend-http';

export function buildHttpUser(user: User): HttpUser {
  return {
    email: user.email,
    id: user.id,
    oauthIdentities: user.oauthIdentities.map(
      (oauthIdentity: OAuthIdentity): HttpUser['oauthIdentities'][number] => ({
        issuer: oauthIdentity.issuer,
        subject: oauthIdentity.subject,
      }),
    ),
    passwordSet: user.passwordSet,
    roles: [...user.roles],
  };
}
