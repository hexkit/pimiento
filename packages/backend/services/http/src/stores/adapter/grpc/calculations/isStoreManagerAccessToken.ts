import {
  type AccessTokenServiceClient,
  type AuthenticateResponse,
} from '@pimiento/backend-auth-user-grpc';
import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type FindOneStoreManagerResponse,
  type StoreManagerServiceClient,
} from '@pimiento/backend-store-store-grpc';

import { AUTH_GRPC_TIMEOUT_MILLISECONDS } from '../../../../users/adapter/grpc/data/authGrpcTimeoutMilliseconds.js';
import { buildHttpUser } from '../../../../users/adapter/http/calculations/buildHttpUser.js';
import { STORE_GRPC_TIMEOUT_MILLISECONDS } from '../data/storeGrpcTimeoutMilliseconds.js';

export async function isStoreManagerAccessToken(
  accessTokenServiceClient: AccessTokenServiceClient,
  storeManagerServiceClient: StoreManagerServiceClient,
  accessToken: string,
  storeId: string | undefined,
): Promise<boolean> {
  const authenticateResponse: AuthenticateResponse = await callGrpcUnary(
    accessTokenServiceClient.authenticate.bind(accessTokenServiceClient),
    { accessToken },
    AUTH_GRPC_TIMEOUT_MILLISECONDS,
  );

  const response: FindOneStoreManagerResponse = await callGrpcUnary(
    storeManagerServiceClient.findOne.bind(storeManagerServiceClient),
    {
      filters: {
        storeIds: storeId === undefined ? [] : [storeId],
        userIds: [buildHttpUser(authenticateResponse.user).id],
      },
    },
    STORE_GRPC_TIMEOUT_MILLISECONDS,
  );

  return response.manager !== undefined;
}
