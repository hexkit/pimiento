import {
  type AccessTokenServiceClient,
  type AuthenticateResponse,
} from '@pimiento/backend-auth-user-grpc';
import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type FindManyStoreManagerResponse,
  type StoreManager,
  type StoreManagerServiceClient,
} from '@pimiento/backend-store-store-grpc';

import { AUTH_GRPC_TIMEOUT_MILLISECONDS } from '../../../../users/adapter/grpc/data/authGrpcTimeoutMilliseconds.js';
import { buildHttpUser } from '../../../../users/adapter/http/calculations/buildHttpUser.js';
import { STORE_GRPC_TIMEOUT_MILLISECONDS } from '../data/storeGrpcTimeoutMilliseconds.js';

export async function findManagedStoreIds(
  accessTokenServiceClient: AccessTokenServiceClient,
  storeManagerServiceClient: StoreManagerServiceClient,
  accessToken: string,
  storeIds: string[],
): Promise<string[]> {
  const authenticateResponse: AuthenticateResponse = await callGrpcUnary(
    accessTokenServiceClient.authenticate.bind(accessTokenServiceClient),
    { accessToken },
    AUTH_GRPC_TIMEOUT_MILLISECONDS,
  );

  const response: FindManyStoreManagerResponse = await callGrpcUnary(
    storeManagerServiceClient.findMany.bind(storeManagerServiceClient),
    {
      filters: {
        storeIds,
        userIds: [buildHttpUser(authenticateResponse.user).id],
      },
    },
    STORE_GRPC_TIMEOUT_MILLISECONDS,
  );

  return response.managers.map(
    (manager: StoreManager): string => manager.storeId,
  );
}
