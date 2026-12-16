import { type AccessTokenGrant } from '@pimiento/backend-auth-user-grpc';
import { type Authentication as HttpAuthentication } from '@pimiento/backend-http';

import { buildHttpUser } from './buildHttpUser.js';

export function buildHttpAuthentication(
  grant: AccessTokenGrant | undefined,
): HttpAuthentication {
  if (grant?.expiresAt === undefined) {
    throw new Error('The auth service answered without an access token grant');
  }

  return {
    accessToken: grant.accessToken,
    expiresAt: grant.expiresAt.toISOString(),
    user: buildHttpUser(grant.user),
  };
}
