import {
  type OAuthIdentity,
  type User,
} from '@pimiento/backend-auth-user-grpc';
import { type User as HttpUser } from '@pimiento/backend-http';

type HttpUserRole = HttpUser['roles'][number];

const HTTP_USER_ROLES: ReadonlySet<string> = new Set<HttpUserRole>([
  'admin',
  'member',
]);

function isHttpUserRole(role: string): role is HttpUserRole {
  return HTTP_USER_ROLES.has(role);
}

export function buildHttpUser(user: User | undefined): HttpUser {
  if (user === undefined) {
    throw new Error('The auth service answered without a user');
  }

  return {
    email: user.email,
    emailVerified: user.emailVerified,
    id: user.id,
    oauthIdentities: user.identities.map(
      (oauthIdentity: OAuthIdentity): HttpUser['oauthIdentities'][number] => ({
        issuer: oauthIdentity.issuer,
        subject: oauthIdentity.subject,
      }),
    ),
    passwordSet: user.passwordSet,
    roles: user.roles.filter(isHttpUserRole),
  };
}
