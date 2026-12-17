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
import { type PasswordResetRequest } from '@pimiento/backend-http';
import { inject } from 'inversify';

import { ClientAddress } from '../../../../http/adapter/http/decorators/ClientAddress.js';
import { passwordResetRequestRequestBodyObject } from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import {
  badRequestResponseObject,
  contentTooLargeResponseObject,
  internalServerErrorResponseObject,
  serviceUnavailableResponseObject,
  tooManyRequestsResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { AUTH_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/authGrpcTimeoutMilliseconds.js';
import { passwordResetRequestAcceptedResponseObject } from '../../open-api/data/userResponseObjects.js';

const PASSWORD_RESETS_TAG: string = 'password-resets';

@Controller('/v1/password-reset-requests')
export class PasswordResetRequestHttpController {
  readonly #userSelfServiceClient: UserSelfServiceClient;

  constructor(
    @inject(UserSelfServiceClient)
    userSelfServiceClient: UserSelfServiceClient,
  ) {
    this.#userSelfServiceClient = userSelfServiceClient;
  }

  @OasOperationId('requestPasswordReset')
  @OasSummary('Request a password reset mail for an email')
  @OasTag(PASSWORD_RESETS_TAG)
  @OasRequestBody(passwordResetRequestRequestBodyObject)
  @OasResponse(
    HttpStatusCode.ACCEPTED,
    passwordResetRequestAcceptedResponseObject,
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
  public async requestPasswordReset(
    @ValidatedBody() request: PasswordResetRequest,
    @ClientAddress() clientAddress: string,
  ): Promise<void> {
    await callGrpcUnary(
      this.#userSelfServiceClient.requestPasswordReset.bind(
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
