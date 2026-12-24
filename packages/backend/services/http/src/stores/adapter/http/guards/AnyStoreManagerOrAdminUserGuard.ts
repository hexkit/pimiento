import { type HonoGuard } from '@inversifyjs/http-hono';
import { AccessTokenServiceClient } from '@pimiento/backend-auth-user-grpc';
import { StoreManagerServiceClient } from '@pimiento/backend-store-store-grpc';
import { type HonoRequest } from 'hono';
import { inject, injectable } from 'inversify';

import { readBearerToken } from '../../../../http/adapter/http/calculations/readBearerToken.js';
import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { isAdminAccessToken } from '../../../../users/adapter/grpc/calculations/isAdminAccessToken.js';
import { isStoreManagerAccessToken } from '../../grpc/calculations/isStoreManagerAccessToken.js';

@injectable()
export class AnyStoreManagerOrAdminUserGuard implements HonoGuard {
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

    if (await isAdminAccessToken(this.#accessTokenServiceClient, accessToken)) {
      return true;
    }

    if (
      await isStoreManagerAccessToken(
        this.#accessTokenServiceClient,
        this.#storeManagerServiceClient,
        accessToken,
        undefined,
      )
    ) {
      return true;
    }

    throw new ProblemError('forbidden');
  }
}
