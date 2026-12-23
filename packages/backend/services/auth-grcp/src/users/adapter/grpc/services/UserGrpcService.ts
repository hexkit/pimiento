import 'reflect-metadata';

import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import {
  UserManagementInputPort,
  type UserWithEmailVerification,
} from '@pimiento/backend-auth-application';
import {
  type AuthenticateWithOAuthRequest,
  type AuthenticateWithOAuthResponse,
  type AuthenticateWithPasswordRequest,
  type AuthenticateWithPasswordResponse,
  type CreateWithOAuthIdentityRequest,
  type CreateWithOAuthIdentityResponse,
  type CreateWithPasswordRequest,
  type CreateWithPasswordResponse,
  type DeleteManyUsersRequest,
  type DeleteManyUsersResponse,
  type FindUserRequest,
  type FindUserResponse,
  type LinkOAuthIdentityRequest,
  type LinkOAuthIdentityResponse,
  type SearchUsersRequest,
  type SearchUsersResponse,
  type SetPasswordRequest,
  type SetPasswordResponse,
  UserServiceService,
  type VerifyEmailRequest,
  type VerifyEmailResponse,
} from '@pimiento/backend-auth-user-grpc';
import { buildPagination } from '@pimiento/backend-common';
import { inject } from 'inversify';

import { buildUserMessage } from '../calculations/buildUserMessage.js';
import { UserGrpcErrorFilter } from '../filters/UserGrpcErrorFilter.js';

@Service(UserServiceService)
@UseErrorFilter(UserGrpcErrorFilter)
export class UserGrpcService {
  readonly #userManagementInputPort: UserManagementInputPort;

  constructor(
    @inject(UserManagementInputPort)
    userManagementInputPort: UserManagementInputPort,
  ) {
    this.#userManagementInputPort = userManagementInputPort;
  }

  @RPC('authenticateWithOAuth')
  public async authenticateWithOAuth(call: {
    request: AuthenticateWithOAuthRequest;
  }): Promise<AuthenticateWithOAuthResponse> {
    const user: UserWithEmailVerification =
      await this.#userManagementInputPort.authenticateWithOAuth(
        call.request.idToken,
      );

    return {
      user: buildUserMessage(user),
    };
  }

  @RPC('authenticateWithPassword')
  public async authenticateWithPassword(call: {
    request: AuthenticateWithPasswordRequest;
  }): Promise<AuthenticateWithPasswordResponse> {
    const user: UserWithEmailVerification =
      await this.#userManagementInputPort.authenticateWithPassword(
        call.request.email,
        call.request.password,
      );

    return {
      user: buildUserMessage(user),
    };
  }

  @RPC('createWithOAuthIdentity')
  public async createWithOAuthIdentity(call: {
    request: CreateWithOAuthIdentityRequest;
  }): Promise<CreateWithOAuthIdentityResponse> {
    const user: UserWithEmailVerification =
      await this.#userManagementInputPort.createWithOAuthIdentity({
        idToken: call.request.idToken,
        roles: call.request.roles,
      });

    return {
      user: buildUserMessage(user),
    };
  }

  @RPC('createWithPassword')
  public async createWithPassword(call: {
    request: CreateWithPasswordRequest;
  }): Promise<CreateWithPasswordResponse> {
    const user: UserWithEmailVerification =
      await this.#userManagementInputPort.createWithPassword({
        email: call.request.email,
        password: call.request.password,
        roles: call.request.roles,
      });

    return {
      user: buildUserMessage(user),
    };
  }

  @RPC('deleteMany')
  public async deleteMany(call: {
    request: DeleteManyUsersRequest;
  }): Promise<DeleteManyUsersResponse> {
    await this.#userManagementInputPort.deleteMany(call.request.ids);

    return {};
  }

  @RPC('find')
  public async find(call: {
    request: FindUserRequest;
  }): Promise<FindUserResponse> {
    const user: UserWithEmailVerification | null =
      await this.#userManagementInputPort.find({
        email: call.request.email,
        id: call.request.id,
      });

    if (user === null) {
      return {};
    }

    return {
      user: buildUserMessage(user),
    };
  }

  @RPC('linkOAuthIdentity')
  public async linkOAuthIdentity(call: {
    request: LinkOAuthIdentityRequest;
  }): Promise<LinkOAuthIdentityResponse> {
    const user: UserWithEmailVerification =
      await this.#userManagementInputPort.linkOAuthIdentity(
        call.request.userId,
        call.request.idToken,
      );

    return {
      user: buildUserMessage(user),
    };
  }

  @RPC('search')
  public async search(call: {
    request: SearchUsersRequest;
  }): Promise<SearchUsersResponse> {
    const users: UserWithEmailVerification[] =
      await this.#userManagementInputPort.findMany({
        filters: {
          emailLike: call.request.emailLike,
          ids: call.request.ids.length === 0 ? undefined : call.request.ids,
        },
        pagination: buildPagination(call.request),
      });

    return {
      users: users.map(buildUserMessage),
    };
  }

  @RPC('setPassword')
  public async setPassword(call: {
    request: SetPasswordRequest;
  }): Promise<SetPasswordResponse> {
    const user: UserWithEmailVerification =
      await this.#userManagementInputPort.setPassword(
        call.request.userId,
        call.request.password,
      );

    return {
      user: buildUserMessage(user),
    };
  }

  @RPC('verifyEmail')
  public async verifyEmail(call: {
    request: VerifyEmailRequest;
  }): Promise<VerifyEmailResponse> {
    await this.#userManagementInputPort.verifyEmail(call.request.token);

    return {};
  }
}
