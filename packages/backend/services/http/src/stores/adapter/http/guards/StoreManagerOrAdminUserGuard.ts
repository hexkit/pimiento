import { type HonoGuard } from '@inversifyjs/http-hono';
import { AccessTokenServiceClient } from '@pimiento/backend-auth-user-grpc';
import {
  StoreManagerServiceClient,
  StoreServiceClient,
} from '@pimiento/backend-store-store-grpc';
import { type HonoRequest } from 'hono';
import { inject, injectable } from 'inversify';

import { readBearerToken } from '../../../../http/adapter/http/calculations/readBearerToken.js';
import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { isAdminAccessToken } from '../../../../users/adapter/grpc/calculations/isAdminAccessToken.js';
import { findStoreOrThrow } from '../../grpc/calculations/findStoreOrThrow.js';
import { isStoreManagerAccessToken } from '../../grpc/calculations/isStoreManagerAccessToken.js';

const STORE_ID_PARAMETER: string = 'storeId';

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

    if (await isAdminAccessToken(this.#accessTokenServiceClient, accessToken)) {
      return true;
    }

    const storeId: string | undefined = request.param(STORE_ID_PARAMETER);

    if (storeId === undefined) {
      throw new ProblemError('forbidden');
    }

    if (
      !(await isStoreManagerAccessToken(
        this.#accessTokenServiceClient,
        this.#storeManagerServiceClient,
        accessToken,
        storeId,
      ))
    ) {
      await findStoreOrThrow(this.#storeServiceClient, storeId);

      throw new ProblemError('forbidden');
    }

    return true;
  }
}
