import 'reflect-metadata';

import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import {
  AccessTokenInputPort,
  type UserWithEmailVerification,
} from '@pimiento/backend-auth-application';
import {
  type AuthenticateAdminRequest,
  type AuthenticateAdminResponse,
  type AuthenticateRequest,
  type AuthenticateResponse,
  AccessTokenServiceService,
  type SignOutRequest,
  type SignOutResponse,
} from '@pimiento/backend-auth-user-grpc';
import { inject } from 'inversify';

import { buildUserMessage } from '../../../../users/adapter/grpc/calculations/buildUserMessage.js';
import { UserGrpcErrorFilter } from '../../../../users/adapter/grpc/filters/UserGrpcErrorFilter.js';

@Service(AccessTokenServiceService)
@UseErrorFilter(UserGrpcErrorFilter)
export class AccessTokenGrpcService {
  readonly #accessTokenInputPort: AccessTokenInputPort;

  constructor(
    @inject(AccessTokenInputPort)
    accessTokenInputPort: AccessTokenInputPort,
  ) {
    this.#accessTokenInputPort = accessTokenInputPort;
  }

  @RPC('authenticate')
  public async authenticate(call: {
    request: AuthenticateRequest;
  }): Promise<AuthenticateResponse> {
    const user: UserWithEmailVerification =
      await this.#accessTokenInputPort.authenticate(call.request.accessToken);

    return {
      user: buildUserMessage(user),
    };
  }

  @RPC('authenticateAdmin')
  public async authenticateAdmin(call: {
    request: AuthenticateAdminRequest;
  }): Promise<AuthenticateAdminResponse> {
    const user: UserWithEmailVerification =
      await this.#accessTokenInputPort.authenticateAdmin(
        call.request.accessToken,
      );

    return {
      user: buildUserMessage(user),
    };
  }

  @RPC('signOut')
  public async signOut(call: {
    request: SignOutRequest;
  }): Promise<SignOutResponse> {
    await this.#accessTokenInputPort.signOut(call.request.accessToken);

    return {};
  }
}
