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
import { type EmailVerificationRequest } from '@pimiento/backend-http';
import { inject } from 'inversify';

import { ClientAddress } from '../../../../http/adapter/http/decorators/ClientAddress.js';
import { emailVerificationRequestRequestBodyObject } from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import {
  badRequestResponseObject,
  contentTooLargeResponseObject,
  internalServerErrorResponseObject,
  serviceUnavailableResponseObject,
  tooManyRequestsResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { AUTH_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/authGrpcTimeoutMilliseconds.js';
import { emailVerificationRequestAcceptedResponseObject } from '../../open-api/data/userResponseObjects.js';

const EMAIL_VERIFICATIONS_TAG: string = 'email-verifications';

@Controller('/v1/email-verification-requests')
export class EmailVerificationRequestHttpController {
  readonly #userSelfServiceClient: UserSelfServiceClient;

  constructor(
    @inject(UserSelfServiceClient)
    userSelfServiceClient: UserSelfServiceClient,
  ) {
    this.#userSelfServiceClient = userSelfServiceClient;
  }

  @OasOperationId('requestEmailVerification')
  @OasSummary('Request a new verification mail for an email')
  @OasTag(EMAIL_VERIFICATIONS_TAG)
  @OasRequestBody(emailVerificationRequestRequestBodyObject)
  @OasResponse(
    HttpStatusCode.ACCEPTED,
    emailVerificationRequestAcceptedResponseObject,
  )
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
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
  @Post()
  @StatusCode(HttpStatusCode.ACCEPTED)
  public async requestEmailVerification(
    @ValidatedBody() request: EmailVerificationRequest,
    @ClientAddress() clientAddress: string,
  ): Promise<void> {
    await callGrpcUnary(
      this.#userSelfServiceClient.requestEmailVerification.bind(
        this.#userSelfServiceClient,
      ),
      {
        clientAddress,
        email: request.email,
      },
      AUTH_GRPC_TIMEOUT_MILLISECONDS,
    );
  }
}
