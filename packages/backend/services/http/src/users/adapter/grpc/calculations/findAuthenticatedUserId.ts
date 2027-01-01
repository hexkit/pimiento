import {
  type AccessTokenServiceClient,
  type AuthenticateResponse,
} from '@pimiento/backend-auth-user-grpc';
import { callGrpcUnary } from '@pimiento/backend-grpc';

import { buildHttpUser } from '../../http/calculations/buildHttpUser.js';
import { AUTH_GRPC_TIMEOUT_MILLISECONDS } from '../data/authGrpcTimeoutMilliseconds.js';

export async function findAuthenticatedUserId(
  accessTokenServiceClient: AccessTokenServiceClient,
  accessToken: string,
): Promise<string> {
  const response: AuthenticateResponse = await callGrpcUnary(
    accessTokenServiceClient.authenticate.bind(accessTokenServiceClient),
    { accessToken },
    AUTH_GRPC_TIMEOUT_MILLISECONDS,
  );

  return buildHttpUser(response.user).id;
}
