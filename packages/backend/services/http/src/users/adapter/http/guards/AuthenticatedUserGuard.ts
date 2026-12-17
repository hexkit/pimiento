import { type HonoGuard } from '@inversifyjs/http-hono';
import { AccessTokenServiceClient } from '@pimiento/backend-auth-user-grpc';
import { callGrpcUnary } from '@pimiento/backend-grpc';
import { type HonoRequest } from 'hono';
import { inject, injectable } from 'inversify';

import { readBearerToken } from '../../../../http/adapter/http/calculations/readBearerToken.js';
import { AUTH_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/authGrpcTimeoutMilliseconds.js';

@injectable()
export class AuthenticatedUserGuard implements HonoGuard {
  readonly #accessTokenServiceClient: AccessTokenServiceClient;

  constructor(
    @inject(AccessTokenServiceClient)
    accessTokenServiceClient: AccessTokenServiceClient,
  ) {
    this.#accessTokenServiceClient = accessTokenServiceClient;
  }

  public async activate(request: HonoRequest): Promise<boolean> {
    const accessToken: string = readBearerToken(
      request.header('authorization'),
    );

    await callGrpcUnary(
      this.#accessTokenServiceClient.authenticate.bind(
        this.#accessTokenServiceClient,
      ),
      { accessToken },
      AUTH_GRPC_TIMEOUT_MILLISECONDS,
    );

    return true;
  }
}
