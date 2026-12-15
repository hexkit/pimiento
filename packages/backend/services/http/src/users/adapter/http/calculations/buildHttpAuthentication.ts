import { type AccessTokenGrant } from '@pimiento/backend-auth-application';
import { type Authentication as HttpAuthentication } from '@pimiento/backend-http';

import { buildHttpUser } from './buildHttpUser.js';

export function buildHttpAuthentication(
  grant: AccessTokenGrant,
): HttpAuthentication {
  return {
    accessToken: grant.accessToken,
    expiresAt: grant.expiresAt.toISOString(),
    user: buildHttpUser(grant.user),
  };
}
