import 'reflect-metadata';

import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import {
  type AccessTokenGrant,
  UserSelfServiceInputPort,
  type UserWithEmailVerification,
} from '@pimiento/backend-auth-application';
import {
  type RequestEmailVerificationRequest,
  type RequestEmailVerificationResponse,
  type RequestPasswordResetRequest,
  type RequestPasswordResetResponse,
  type ResetPasswordRequest,
  type ResetPasswordResponse,
  type SelfServiceVerifyEmailRequest,
  type SelfServiceVerifyEmailResponse,
  type SignInWithOAuthRequest,
  type SignInWithOAuthResponse,
  type SignInWithPasswordRequest,
  type SignInWithPasswordResponse,
  type SignUpWithOAuthIdentityRequest,
  type SignUpWithOAuthIdentityResponse,
  type SignUpWithPasswordRequest,
  type SignUpWithPasswordResponse,
  UserSelfServiceService,
} from '@pimiento/backend-auth-user-grpc';
import { inject } from 'inversify';

import { buildAccessTokenGrantMessage } from '../../../../accessTokens/adapter/grpc/calculations/buildAccessTokenGrantMessage.js';
import { buildUserMessage } from '../calculations/buildUserMessage.js';
import { UserGrpcErrorFilter } from '../filters/UserGrpcErrorFilter.js';

@Service(UserSelfServiceService)
@UseErrorFilter(UserGrpcErrorFilter)
export class UserSelfServiceGrpcService {
  readonly #userSelfServiceInputPort: UserSelfServiceInputPort;

  constructor(
    @inject(UserSelfServiceInputPort)
    userSelfServiceInputPort: UserSelfServiceInputPort,
  ) {
    this.#userSelfServiceInputPort = userSelfServiceInputPort;
  }

  @RPC('requestEmailVerification')
  public async requestEmailVerification(call: {
    request: RequestEmailVerificationRequest;
  }): Promise<RequestEmailVerificationResponse> {
    await this.#userSelfServiceInputPort.requestEmailVerification({
      clientAddress: call.request.clientAddress,
      email: call.request.email,
    });

    return {};
  }

  @RPC('requestPasswordReset')
  public async requestPasswordReset(call: {
    request: RequestPasswordResetRequest;
  }): Promise<RequestPasswordResetResponse> {
    await this.#userSelfServiceInputPort.requestPasswordReset({
      clientAddress: call.request.clientAddress,
      email: call.request.email,
    });

    return {};
  }

  @RPC('resetPassword')
  public async resetPassword(call: {
    request: ResetPasswordRequest;
  }): Promise<ResetPasswordResponse> {
    await this.#userSelfServiceInputPort.resetPassword({
      clientAddress: call.request.clientAddress,
      password: call.request.password,
      token: call.request.token,
    });

    return {};
  }

  @RPC('signInWithOAuth')
  public async signInWithOAuth(call: {
    request: SignInWithOAuthRequest;
  }): Promise<SignInWithOAuthResponse> {
    const grant: AccessTokenGrant =
      await this.#userSelfServiceInputPort.signInWithOAuth({
        clientAddress: call.request.clientAddress,
        idToken: call.request.idToken,
        nonce: call.request.nonce,
      });

    return {
      grant: buildAccessTokenGrantMessage(grant),
    };
  }

  @RPC('signInWithPassword')
  public async signInWithPassword(call: {
    request: SignInWithPasswordRequest;
  }): Promise<SignInWithPasswordResponse> {
    const grant: AccessTokenGrant =
      await this.#userSelfServiceInputPort.signInWithPassword({
        clientAddress: call.request.clientAddress,
        email: call.request.email,
        password: call.request.password,
      });

    return {
      grant: buildAccessTokenGrantMessage(grant),
    };
  }

  @RPC('signUpWithOAuthIdentity')
  public async signUpWithOAuthIdentity(call: {
    request: SignUpWithOAuthIdentityRequest;
  }): Promise<SignUpWithOAuthIdentityResponse> {
    const user: UserWithEmailVerification =
      await this.#userSelfServiceInputPort.signUpWithOAuthIdentity({
        clientAddress: call.request.clientAddress,
        idToken: call.request.idToken,
        nonce: call.request.nonce,
      });

    return {
      user: buildUserMessage(user),
    };
  }

  @RPC('signUpWithPassword')
  public async signUpWithPassword(call: {
    request: SignUpWithPasswordRequest;
  }): Promise<SignUpWithPasswordResponse> {
    const user: UserWithEmailVerification =
      await this.#userSelfServiceInputPort.signUpWithPassword({
        clientAddress: call.request.clientAddress,
        email: call.request.email,
        password: call.request.password,
      });

    return {
      user: buildUserMessage(user),
    };
  }

  @RPC('verifyEmail')
  public async verifyEmail(call: {
    request: SelfServiceVerifyEmailRequest;
  }): Promise<SelfServiceVerifyEmailResponse> {
    await this.#userSelfServiceInputPort.verifyEmail({
      clientAddress: call.request.clientAddress,
      token: call.request.token,
    });

    return {};
  }
}
