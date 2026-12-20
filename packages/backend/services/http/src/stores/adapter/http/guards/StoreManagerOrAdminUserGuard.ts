import { type HonoGuard } from '@inversifyjs/http-hono';
import {
  AccessTokenServiceClient,
  type AuthenticateResponse,
  userErrorDomain,
  UserErrorReason,
} from '@pimiento/backend-auth-user-grpc';
import {
  callGrpcUnary,
  type GrpcErrorDetails,
  isGrpcServiceError,
  readGrpcErrorDetails,
} from '@pimiento/backend-grpc';
import {
  type ListStoreManagersResponse,
  type StoreManager,
  StoreManagerServiceClient,
} from '@pimiento/backend-store-store-grpc';
import { type HonoRequest } from 'hono';
import { inject, injectable } from 'inversify';

import { readBearerToken } from '../../../../http/adapter/http/calculations/readBearerToken.js';
import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { AUTH_GRPC_TIMEOUT_MILLISECONDS } from '../../../../users/adapter/grpc/data/authGrpcTimeoutMilliseconds.js';
import { buildHttpUser } from '../../../../users/adapter/http/calculations/buildHttpUser.js';
import { STORE_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/storeGrpcTimeoutMilliseconds.js';

const ACCESS_FORBIDDEN_REASON: string = UserErrorReason.ACCESS_FORBIDDEN;
const STORE_ID_PARAMETER: string = 'storeId';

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

@injectable()
export class StoreManagerOrAdminUserGuard implements HonoGuard {
  readonly #accessTokenServiceClient: AccessTokenServiceClient;
  readonly #storeManagerServiceClient: StoreManagerServiceClient;

  constructor(
    @inject(AccessTokenServiceClient)
    accessTokenServiceClient: AccessTokenServiceClient,
    @inject(StoreManagerServiceClient)
    storeManagerServiceClient: StoreManagerServiceClient,
  ) {
    this.#accessTokenServiceClient = accessTokenServiceClient;
    this.#storeManagerServiceClient = storeManagerServiceClient;
  }

  public async activate(request: HonoRequest): Promise<boolean> {
    const accessToken: string = readBearerToken(
      request.header('authorization'),
    );

    try {
      await callGrpcUnary(
        this.#accessTokenServiceClient.authenticateAdmin.bind(
          this.#accessTokenServiceClient,
        ),
        { accessToken },
        AUTH_GRPC_TIMEOUT_MILLISECONDS,
      );

      return true;
    } catch (error: unknown) {
      if (!isAccessForbiddenError(error)) {
        throw error;
      }
    }

    const storeId: string | undefined = request.param(STORE_ID_PARAMETER);

    if (
      storeId === undefined ||
      !(await this.#isStoreManager(accessToken, storeId))
    ) {
      throw new ProblemError('forbidden');
    }

    return true;
  }

  async #isStoreManager(
    accessToken: string,
    storeId: string,
  ): Promise<boolean> {
    const authenticateResponse: AuthenticateResponse = await callGrpcUnary(
      this.#accessTokenServiceClient.authenticate.bind(
        this.#accessTokenServiceClient,
      ),
      { accessToken },
      AUTH_GRPC_TIMEOUT_MILLISECONDS,
    );

    const userId: string = buildHttpUser(
      authenticateResponse.user,
    ).id.toLowerCase();

    const listStoreManagersResponse: ListStoreManagersResponse =
      await callGrpcUnary(
        this.#storeManagerServiceClient.list.bind(
          this.#storeManagerServiceClient,
        ),
        { storeId },
        STORE_GRPC_TIMEOUT_MILLISECONDS,
      );

    return listStoreManagersResponse.managers.some(
      (manager: StoreManager): boolean => manager.userId === userId,
    );
  }
}
