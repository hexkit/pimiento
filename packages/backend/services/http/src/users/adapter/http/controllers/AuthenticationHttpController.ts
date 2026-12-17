import 'reflect-metadata';

import {
  Controller,
  Delete,
  HttpStatusCode,
  Post,
  StatusCode,
} from '@inversifyjs/http-core';
import {
  OasOperationId,
  OasRequestBody,
  OasResponse,
  OasSecurity,
  OasSummary,
  OasTag,
} from '@inversifyjs/http-open-api';
import { ValidatedBody } from '@inversifyjs/open-api-validation';
import {
  AccessTokenServiceClient,
  type SignInWithOAuthResponse,
  type SignInWithPasswordResponse,
  UserSelfServiceClient,
} from '@pimiento/backend-auth-user-grpc';
import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type Authentication as HttpAuthentication,
  type IdTokenCredentials,
  type PasswordCredentials,
} from '@pimiento/backend-http';
import { inject } from 'inversify';

import { BearerToken } from '../../../../http/adapter/http/decorators/BearerToken.js';
import { ClientAddress } from '../../../../http/adapter/http/decorators/ClientAddress.js';
import {
  idTokenCredentialsRequestBodyObject,
  passwordCredentialsRequestBodyObject,
} from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import {
  authenticationRequiredResponseObject,
  badRequestResponseObject,
  contentTooLargeResponseObject,
  forbiddenResponseObject,
  internalServerErrorResponseObject,
  serviceUnavailableResponseObject,
  tooManyRequestsResponseObject,
  unauthorizedResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import {
  AUTH_GRPC_TIMEOUT_MILLISECONDS,
  OAUTH_GRPC_TIMEOUT_MILLISECONDS,
} from '../../grpc/data/authGrpcTimeoutMilliseconds.js';
import {
  authenticationResponseObject,
  signedOutResponseObject,
} from '../../open-api/data/userResponseObjects.js';
import { buildHttpAuthentication } from '../calculations/buildHttpAuthentication.js';

const AUTHENTICATIONS_TAG: string = 'authentications';

@Controller('/v1/authentications')
export class AuthenticationHttpController {
  readonly #userSelfServiceClient: UserSelfServiceClient;
  readonly #accessTokenServiceClient: AccessTokenServiceClient;

  constructor(
    @inject(UserSelfServiceClient)
    userSelfServiceClient: UserSelfServiceClient,
    @inject(AccessTokenServiceClient)
    accessTokenServiceClient: AccessTokenServiceClient,
  ) {
    this.#userSelfServiceClient = userSelfServiceClient;
    this.#accessTokenServiceClient = accessTokenServiceClient;
  }

  @OasOperationId('signOut')
  @OasSummary('Sign out, revoking the access token of the request')
  @OasTag(AUTHENTICATIONS_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasResponse(HttpStatusCode.NO_CONTENT, signedOutResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    serviceUnavailableResponseObject,
  )
  @Delete('/current')
  @StatusCode(HttpStatusCode.NO_CONTENT)
  public async signOut(@BearerToken() accessToken: string): Promise<void> {
    await callGrpcUnary(
      this.#accessTokenServiceClient.signOut.bind(
        this.#accessTokenServiceClient,
      ),
      { accessToken },
      AUTH_GRPC_TIMEOUT_MILLISECONDS,
    );
  }

  @OasOperationId('signInWithOAuth')
  @OasSummary('Sign in with an OpenID Connect ID token')
  @OasTag(AUTHENTICATIONS_TAG)
  @OasRequestBody(idTokenCredentialsRequestBodyObject)
  @OasResponse(HttpStatusCode.OK, authenticationResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(HttpStatusCode.UNAUTHORIZED, unauthorizedResponseObject)
  @OasResponse(HttpStatusCode.FORBIDDEN, forbiddenResponseObject)
  @OasResponse(HttpStatusCode.PAYLOAD_TOO_LARGE, contentTooLargeResponseObject)
  @OasResponse(
    HttpStatusCode.UNSUPPORTED_MEDIA_TYPE,
    unsupportedMediaTypeResponseObject,
  )
  @OasResponse(HttpStatusCode.TOO_MANY_REQUESTS, tooManyRequestsResponseObject)
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    serviceUnavailableResponseObject,
  )
  @Post('/oauth')
  @StatusCode(HttpStatusCode.OK)
  public async signInWithOAuth(
    @ValidatedBody() credentials: IdTokenCredentials,
    @ClientAddress() clientAddress: string,
  ): Promise<HttpAuthentication> {
    const response: SignInWithOAuthResponse = await callGrpcUnary(
      this.#userSelfServiceClient.signInWithOAuth.bind(
        this.#userSelfServiceClient,
      ),
      {
        clientAddress,
        idToken: credentials.idToken,
        nonce: credentials.nonce,
      },
      OAUTH_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpAuthentication(response.grant);
  }

  @OasOperationId('signInWithPassword')
  @OasSummary('Sign in with an email and a password')
  @OasTag(AUTHENTICATIONS_TAG)
  @OasRequestBody(passwordCredentialsRequestBodyObject)
  @OasResponse(HttpStatusCode.OK, authenticationResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(HttpStatusCode.UNAUTHORIZED, unauthorizedResponseObject)
  @OasResponse(HttpStatusCode.FORBIDDEN, forbiddenResponseObject)
  @OasResponse(HttpStatusCode.PAYLOAD_TOO_LARGE, contentTooLargeResponseObject)
  @OasResponse(
    HttpStatusCode.UNSUPPORTED_MEDIA_TYPE,
    unsupportedMediaTypeResponseObject,
  )
  @OasResponse(HttpStatusCode.TOO_MANY_REQUESTS, tooManyRequestsResponseObject)
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    serviceUnavailableResponseObject,
  )
  @Post('/password')
  @StatusCode(HttpStatusCode.OK)
  public async signInWithPassword(
    @ValidatedBody() credentials: PasswordCredentials,
    @ClientAddress() clientAddress: string,
  ): Promise<HttpAuthentication> {
    const response: SignInWithPasswordResponse = await callGrpcUnary(
      this.#userSelfServiceClient.signInWithPassword.bind(
        this.#userSelfServiceClient,
      ),
      {
        clientAddress,
        email: credentials.email,
        password: credentials.password,
      },
      AUTH_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpAuthentication(response.grant);
  }
}
