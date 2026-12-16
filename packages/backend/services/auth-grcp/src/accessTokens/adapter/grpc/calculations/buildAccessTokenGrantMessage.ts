import { type AccessTokenGrant } from '@pimiento/backend-auth-application';
import { type AccessTokenGrant as AccessTokenGrantMessage } from '@pimiento/backend-auth-user-grpc';

import { buildUserMessage } from '../../../../users/adapter/grpc/calculations/buildUserMessage.js';

export function buildAccessTokenGrantMessage(
  grant: AccessTokenGrant,
): AccessTokenGrantMessage {
  return {
    accessToken: grant.accessToken,
    expiresAt: grant.expiresAt,
    user: buildUserMessage(grant.user),
  };
}
