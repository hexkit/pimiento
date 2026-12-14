import 'reflect-metadata';

import { RPC, Service } from '@inversifyjs/grpc-core';
import {
  type OAuthIdentity,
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
  type FindUserRequest,
  type FindUserResponse,
  type LinkOAuthIdentityRequest,
  type LinkOAuthIdentityResponse,
  type OAuthIdentity as OAuthIdentityMessage,
  type SetPasswordRequest,
  type SetPasswordResponse,
  type User as UserMessage,
  UserServiceService,
  type VerifyEmailRequest,
  type VerifyEmailResponse,
} from '@pimiento/backend-auth-user-grpc';
import { inject } from 'inversify';

@Service(UserServiceService)
export class UserGrpcService {
  constructor(
    @inject(UserManagementInputPort)
    private readonly userManagementInputPort: UserManagementInputPort,
  ) {}

  @RPC('authenticateWithOAuth')
  public async authenticateWithOAuth(call: {
    request: AuthenticateWithOAuthRequest;
  }): Promise<AuthenticateWithOAuthResponse> {
    const user: UserWithEmailVerification =
      await this.userManagementInputPort.authenticateWithOAuth(
        call.request.idToken,
      );

    return {
      user: this.#toUserMessage(user),
    };
  }

  @RPC('authenticateWithPassword')
  public async authenticateWithPassword(call: {
    request: AuthenticateWithPasswordRequest;
  }): Promise<AuthenticateWithPasswordResponse> {
    const user: UserWithEmailVerification =
      await this.userManagementInputPort.authenticateWithPassword(
        call.request.email,
        call.request.password,
      );

    return {
      user: this.#toUserMessage(user),
    };
  }

  @RPC('createWithOAuthIdentity')
  public async createWithOAuthIdentity(call: {
    request: CreateWithOAuthIdentityRequest;
  }): Promise<CreateWithOAuthIdentityResponse> {
    const user: UserWithEmailVerification =
      await this.userManagementInputPort.createWithOAuthIdentity({
        idToken: call.request.idToken,
        roles: call.request.roles,
      });

    return {
      user: this.#toUserMessage(user),
    };
  }

  @RPC('createWithPassword')
  public async createWithPassword(call: {
    request: CreateWithPasswordRequest;
  }): Promise<CreateWithPasswordResponse> {
    const user: UserWithEmailVerification =
      await this.userManagementInputPort.createWithPassword({
        email: call.request.email,
        password: call.request.password,
        roles: call.request.roles,
      });

    return {
      user: this.#toUserMessage(user),
    };
  }

  @RPC('find')
  public async find(call: {
    request: FindUserRequest;
  }): Promise<FindUserResponse> {
    const user: UserWithEmailVerification | null =
      await this.userManagementInputPort.find({
        email: call.request.email,
        id: call.request.id,
      });

    if (user === null) {
      return {};
    }

    return {
      user: this.#toUserMessage(user),
    };
  }

  @RPC('linkOAuthIdentity')
  public async linkOAuthIdentity(call: {
    request: LinkOAuthIdentityRequest;
  }): Promise<LinkOAuthIdentityResponse> {
    const user: UserWithEmailVerification =
      await this.userManagementInputPort.linkOAuthIdentity(
        call.request.userId,
        call.request.idToken,
      );

    return {
      user: this.#toUserMessage(user),
    };
  }

  @RPC('setPassword')
  public async setPassword(call: {
    request: SetPasswordRequest;
  }): Promise<SetPasswordResponse> {
    const user: UserWithEmailVerification =
      await this.userManagementInputPort.setPassword(
        call.request.userId,
        call.request.password,
      );

    return {
      user: this.#toUserMessage(user),
    };
  }

  @RPC('verifyEmail')
  public async verifyEmail(call: {
    request: VerifyEmailRequest;
  }): Promise<VerifyEmailResponse> {
    await this.userManagementInputPort.verifyEmail(call.request.token);

    return {};
  }

  #toOAuthIdentityMessage(identity: OAuthIdentity): OAuthIdentityMessage {
    return {
      issuer: identity.issuer,
      subject: identity.subject,
    };
  }

  #toUserMessage(user: UserWithEmailVerification): UserMessage {
    return {
      email: user.email,
      emailVerified: user.emailVerified,
      id: user.id,
      identities: user.oauthIdentities.map(
        (identity: OAuthIdentity): OAuthIdentityMessage =>
          this.#toOAuthIdentityMessage(identity),
      ),
      passwordSet: user.passwordSet,
      roles: [...user.roles],
    };
  }
}
