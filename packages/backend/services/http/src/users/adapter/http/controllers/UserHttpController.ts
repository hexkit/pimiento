import 'reflect-metadata';

import {
  Controller,
  HttpStatusCode,
  Post,
  StatusCode,
} from '@inversifyjs/http-core';
import {
  OasOperationId,
  OasRequestBody,
  OasResponse,
  OasSummary,
  OasTag,
} from '@inversifyjs/http-open-api';
import { ValidatedBody } from '@inversifyjs/open-api-validation';
import {
  type UserWithEmailVerification,
  UserSelfServiceInputPort,
} from '@pimiento/backend-auth-application';
import {
  type IdTokenCredentials,
  type PasswordCredentials,
  type User as HttpUser,
} from '@pimiento/backend-http';
import { inject } from 'inversify';

import { ClientAddress } from '../../../../http/adapter/http/decorators/ClientAddress.js';
import {
  idTokenCredentialsRequestBodyObject,
  passwordCredentialsRequestBodyObject,
} from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import {
  badRequestResponseObject,
  conflictResponseObject,
  contentTooLargeResponseObject,
  internalServerErrorResponseObject,
  serviceUnavailableResponseObject,
  tooManyRequestsResponseObject,
  unauthorizedResponseObject,
  unprocessableContentResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { createdMemberResponseObject } from '../../open-api/data/userResponseObjects.js';
import { buildHttpUser } from '../calculations/buildHttpUser.js';

const USERS_TAG: string = 'users';

@Controller('/v1/users')
export class UserHttpController {
  constructor(
    @inject(UserSelfServiceInputPort)
    private readonly userSelfServiceInputPort: UserSelfServiceInputPort,
  ) {}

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
    const user: UserWithEmailVerification =
      await this.userSelfServiceInputPort.signUpWithOAuthIdentity({
        clientAddress,
        idToken: credentials.idToken,
        nonce: credentials.nonce,
      });

    return buildHttpUser(user);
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
    const user: UserWithEmailVerification =
      await this.userSelfServiceInputPort.signUpWithPassword({
        clientAddress,
        email: credentials.email,
        password: credentials.password,
      });

    return buildHttpUser(user);
  }
}
