import 'reflect-metadata';

import {
  Controller,
  Get,
  HttpStatusCode,
  Post,
  StatusCode,
  UseGuard,
} from '@inversifyjs/http-core';
import {
  OasOperationId,
  OasParameter,
  OasRequestBody,
  OasResponse,
  OasSecurity,
  OasSummary,
  OasTag,
} from '@inversifyjs/http-open-api';
import {
  ValidatedBody,
  ValidatedQuery,
} from '@inversifyjs/open-api-validation';
import {
  AccessTokenServiceClient,
  type AuthenticateResponse,
  type SearchUsersResponse,
  type SignUpWithOAuthIdentityResponse,
  type SignUpWithPasswordResponse,
  type User,
  UserServiceClient,
  UserSelfServiceClient,
} from '@pimiento/backend-auth-user-grpc';
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from '@pimiento/backend-common';
import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type IdTokenCredentials,
  type PasswordCredentials,
  type User as HttpUser,
  type UserPage,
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
  conflictResponseObject,
  contentTooLargeResponseObject,
  internalServerErrorResponseObject,
  roleForbiddenResponseObject,
  serviceUnavailableResponseObject,
  tooManyRequestsResponseObject,
  unauthorizedResponseObject,
  unprocessableContentResponseObject,
  unsupportedMediaTypeResponseObject,
  userSearchBadRequestResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import {
  AUTH_GRPC_TIMEOUT_MILLISECONDS,
  OAUTH_GRPC_TIMEOUT_MILLISECONDS,
} from '../../grpc/data/authGrpcTimeoutMilliseconds.js';
import {
  emailLikeParameterObject,
  pageParameterObject,
  pageSizeParameterObject,
} from '../../open-api/data/userParameterObjects.js';
import {
  createdMemberResponseObject,
  currentUserResponseObject,
  userPageResponseObject,
} from '../../open-api/data/userResponseObjects.js';
import { buildHttpUser } from '../calculations/buildHttpUser.js';
import { AdminUserGuard } from '../guards/AdminUserGuard.js';
import { type UserSearchParameters } from '../models/UserSearchParameters.js';

const USERS_TAG: string = 'users';

@Controller('/v1/users')
export class UserHttpController {
  readonly #userSelfServiceClient: UserSelfServiceClient;
  readonly #accessTokenServiceClient: AccessTokenServiceClient;
  readonly #userServiceClient: UserServiceClient;

  constructor(
    @inject(UserSelfServiceClient)
    userSelfServiceClient: UserSelfServiceClient,
    @inject(AccessTokenServiceClient)
    accessTokenServiceClient: AccessTokenServiceClient,
    @inject(UserServiceClient)
    userServiceClient: UserServiceClient,
  ) {
    this.#userSelfServiceClient = userSelfServiceClient;
    this.#accessTokenServiceClient = accessTokenServiceClient;
    this.#userServiceClient = userServiceClient;
  }

  @OasOperationId('findCurrentUser')
  @OasSummary('Read the user the access token belongs to')
  @OasTag(USERS_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasResponse(HttpStatusCode.OK, currentUserResponseObject)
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
  @Get('/me')
  public async findCurrentUser(
    @BearerToken() accessToken: string,
  ): Promise<HttpUser> {
    const response: AuthenticateResponse = await callGrpcUnary(
      this.#accessTokenServiceClient.authenticate.bind(
        this.#accessTokenServiceClient,
      ),
      { accessToken },
      AUTH_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpUser(response.user);
  }

  @OasOperationId('searchUsers')
  @OasSummary('Search users by email, one page at a time, as an admin')
  @OasTag(USERS_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(emailLikeParameterObject)
  @OasParameter(pageParameterObject)
  @OasParameter(pageSizeParameterObject)
  @OasResponse(HttpStatusCode.OK, userPageResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, userSearchBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, roleForbiddenResponseObject)
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    serviceUnavailableResponseObject,
  )
  @Get()
  @UseGuard(AdminUserGuard)
  public async searchUsers(
    @ValidatedQuery() parameters: UserSearchParameters,
  ): Promise<UserPage> {
    const page: number = parameters.page ?? DEFAULT_PAGE;
    const pageSize: number = parameters.pageSize ?? DEFAULT_PAGE_SIZE;

    const response: SearchUsersResponse = await callGrpcUnary(
      this.#userServiceClient.search.bind(this.#userServiceClient),
      {
        emailLike: parameters.emailLike,
        page,
        pageSize,
      },
      AUTH_GRPC_TIMEOUT_MILLISECONDS,
    );

    return {
      items: response.users.map((user: User): HttpUser => buildHttpUser(user)),
      page,
      pageSize,
    };
  }

  @OasOperationId('signUpWithOAuthIdentity')
  @OasSummary('Sign up as a member with an OpenID Connect ID token')
  @OasTag(USERS_TAG)
  @OasRequestBody(idTokenCredentialsRequestBodyObject)
  @OasResponse(HttpStatusCode.CREATED, createdMemberResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(HttpStatusCode.UNAUTHORIZED, unauthorizedResponseObject)
  @OasResponse(HttpStatusCode.CONFLICT, conflictResponseObject)
  @OasResponse(HttpStatusCode.PAYLOAD_TOO_LARGE, contentTooLargeResponseObject)
  @OasResponse(
    HttpStatusCode.UNSUPPORTED_MEDIA_TYPE,
    unsupportedMediaTypeResponseObject,
  )
  @OasResponse(
    HttpStatusCode.UNPROCESSABLE_ENTITY,
    unprocessableContentResponseObject,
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
  @StatusCode(HttpStatusCode.CREATED)
  public async signUpWithOAuthIdentity(
    @ValidatedBody() credentials: IdTokenCredentials,
    @ClientAddress() clientAddress: string,
  ): Promise<HttpUser> {
    const response: SignUpWithOAuthIdentityResponse = await callGrpcUnary(
      this.#userSelfServiceClient.signUpWithOAuthIdentity.bind(
        this.#userSelfServiceClient,
      ),
      {
        clientAddress,
        idToken: credentials.idToken,
        nonce: credentials.nonce,
      },
      OAUTH_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpUser(response.user);
  }

  @OasOperationId('signUpWithPassword')
  @OasSummary('Sign up as a member with an email and a password')
  @OasTag(USERS_TAG)
  @OasRequestBody(passwordCredentialsRequestBodyObject)
  @OasResponse(HttpStatusCode.CREATED, createdMemberResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(HttpStatusCode.CONFLICT, conflictResponseObject)
  @OasResponse(HttpStatusCode.PAYLOAD_TOO_LARGE, contentTooLargeResponseObject)
  @OasResponse(
    HttpStatusCode.UNSUPPORTED_MEDIA_TYPE,
    unsupportedMediaTypeResponseObject,
  )
  @OasResponse(
    HttpStatusCode.UNPROCESSABLE_ENTITY,
    unprocessableContentResponseObject,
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
  @StatusCode(HttpStatusCode.CREATED)
  public async signUpWithPassword(
    @ValidatedBody() credentials: PasswordCredentials,
    @ClientAddress() clientAddress: string,
  ): Promise<HttpUser> {
    const response: SignUpWithPasswordResponse = await callGrpcUnary(
      this.#userSelfServiceClient.signUpWithPassword.bind(
        this.#userSelfServiceClient,
      ),
      {
        clientAddress,
        email: credentials.email,
        password: credentials.password,
      },
      AUTH_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpUser(response.user);
  }
}
