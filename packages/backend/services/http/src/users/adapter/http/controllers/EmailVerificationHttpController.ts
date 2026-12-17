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
import { UserSelfServiceClient } from '@pimiento/backend-auth-user-grpc';
import { callGrpcUnary } from '@pimiento/backend-grpc';
import { type EmailVerification } from '@pimiento/backend-http';
import { inject } from 'inversify';

import { ClientAddress } from '../../../../http/adapter/http/decorators/ClientAddress.js';
import { emailVerificationRequestBodyObject } from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import {
  badRequestResponseObject,
  contentTooLargeResponseObject,
  internalServerErrorResponseObject,
  serviceUnavailableResponseObject,
  tooManyRequestsResponseObject,
  unprocessableVerificationTokenResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { AUTH_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/authGrpcTimeoutMilliseconds.js';
import { emailVerifiedResponseObject } from '../../open-api/data/userResponseObjects.js';

const EMAIL_VERIFICATIONS_TAG: string = 'email-verifications';

@Controller('/v1/email-verifications')
export class EmailVerificationHttpController {
  readonly #userSelfServiceClient: UserSelfServiceClient;

  constructor(
    @inject(UserSelfServiceClient)
    userSelfServiceClient: UserSelfServiceClient,
  ) {
    this.#userSelfServiceClient = userSelfServiceClient;
  }

  @OasOperationId('verifyEmail')
  @OasSummary('Verify an email with the token from its verification mail')
  @OasTag(EMAIL_VERIFICATIONS_TAG)
  @OasRequestBody(emailVerificationRequestBodyObject)
  @OasResponse(HttpStatusCode.NO_CONTENT, emailVerifiedResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(HttpStatusCode.PAYLOAD_TOO_LARGE, contentTooLargeResponseObject)
  @OasResponse(
    HttpStatusCode.UNSUPPORTED_MEDIA_TYPE,
    unsupportedMediaTypeResponseObject,
  )
  @OasResponse(
    HttpStatusCode.UNPROCESSABLE_ENTITY,
    unprocessableVerificationTokenResponseObject,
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
  @Post()
  @StatusCode(HttpStatusCode.NO_CONTENT)
  public async verifyEmail(
    @ValidatedBody() verification: EmailVerification,
    @ClientAddress() clientAddress: string,
  ): Promise<void> {
    await callGrpcUnary(
      this.#userSelfServiceClient.verifyEmail.bind(this.#userSelfServiceClient),
      {
        clientAddress,
        token: verification.token,
      },
      AUTH_GRPC_TIMEOUT_MILLISECONDS,
    );
  }
}
