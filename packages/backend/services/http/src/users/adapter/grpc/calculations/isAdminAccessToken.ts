import {
  type AccessTokenServiceClient,
  userErrorDomain,
  UserErrorReason,
} from '@pimiento/backend-auth-user-grpc';
import {
  callGrpcUnary,
  type GrpcErrorDetails,
  isGrpcServiceError,
  readGrpcErrorDetails,
} from '@pimiento/backend-grpc';

import { AUTH_GRPC_TIMEOUT_MILLISECONDS } from '../data/authGrpcTimeoutMilliseconds.js';

const ACCESS_FORBIDDEN_REASON: string = UserErrorReason.ACCESS_FORBIDDEN;

function isAccessForbiddenError(error: unknown): boolean {
  if (!isGrpcServiceError(error)) {
    return false;
  }

  const details: GrpcErrorDetails | undefined = readGrpcErrorDetails(
    error.metadata,
  );

  return (
    details?.domain === userErrorDomain &&
    details.reason === ACCESS_FORBIDDEN_REASON
  );
}

export async function isAdminAccessToken(
  accessTokenServiceClient: AccessTokenServiceClient,
  accessToken: string,
): Promise<boolean> {
  try {
    await callGrpcUnary(
      accessTokenServiceClient.authenticateAdmin.bind(accessTokenServiceClient),
      { accessToken },
      AUTH_GRPC_TIMEOUT_MILLISECONDS,
    );

    return true;
  } catch (error: unknown) {
    if (isAccessForbiddenError(error)) {
      return false;
    }

    throw error;
  }
}
