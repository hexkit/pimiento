import {
  type OAuthIdentity,
  type UserWithEmailVerification,
} from '@pimiento/backend-auth-application';
import { type User as HttpUser } from '@pimiento/backend-http';

export function buildHttpUser(user: UserWithEmailVerification): HttpUser {
  return {
    email: user.email,
    emailVerified: user.emailVerified,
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
