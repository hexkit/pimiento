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
  type FindOneStoreManagerResponse,
  StoreManagerServiceClient,
  StoreServiceClient,
} from '@pimiento/backend-store-store-grpc';
import { type HonoRequest } from 'hono';
import { inject, injectable } from 'inversify';

import { readBearerToken } from '../../../../http/adapter/http/calculations/readBearerToken.js';
import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { AUTH_GRPC_TIMEOUT_MILLISECONDS } from '../../../../users/adapter/grpc/data/authGrpcTimeoutMilliseconds.js';
import { buildHttpUser } from '../../../../users/adapter/http/calculations/buildHttpUser.js';
import { findStoreOrThrow } from '../../grpc/calculations/findStoreOrThrow.js';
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
  readonly #storeServiceClient: StoreServiceClient;

  constructor(
    @inject(AccessTokenServiceClient)
    accessTokenServiceClient: AccessTokenServiceClient,
    @inject(StoreManagerServiceClient)
    storeManagerServiceClient: StoreManagerServiceClient,
    @inject(StoreServiceClient)
    storeServiceClient: StoreServiceClient,
  ) {
    this.#accessTokenServiceClient = accessTokenServiceClient;
    this.#storeManagerServiceClient = storeManagerServiceClient;
    this.#storeServiceClient = storeServiceClient;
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

    if (storeId === undefined) {
      throw new ProblemError('forbidden');
    }

    if (!(await this.#isStoreManager(accessToken, storeId))) {
      await findStoreOrThrow(this.#storeServiceClient, storeId);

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

    const response: FindOneStoreManagerResponse = await callGrpcUnary(
      this.#storeManagerServiceClient.findOne.bind(
        this.#storeManagerServiceClient,
      ),
      {
        filters: {
          storeIds: [storeId],
          userIds: [buildHttpUser(authenticateResponse.user).id],
        },
      },
      STORE_GRPC_TIMEOUT_MILLISECONDS,
    );

    return response.manager !== undefined;
  }
}
