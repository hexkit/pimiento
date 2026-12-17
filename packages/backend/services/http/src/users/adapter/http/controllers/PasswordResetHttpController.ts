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
import { type PasswordReset } from '@pimiento/backend-http';
import { inject } from 'inversify';

import { ClientAddress } from '../../../../http/adapter/http/decorators/ClientAddress.js';
import { passwordResetRequestBodyObject } from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import {
  badRequestResponseObject,
  contentTooLargeResponseObject,
  internalServerErrorResponseObject,
  serviceUnavailableResponseObject,
  tooManyRequestsResponseObject,
  unprocessablePasswordResetResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { AUTH_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/authGrpcTimeoutMilliseconds.js';
import { passwordResetResponseObject } from '../../open-api/data/userResponseObjects.js';

const PASSWORD_RESETS_TAG: string = 'password-resets';

@Controller('/v1/password-resets')
export class PasswordResetHttpController {
  readonly #userSelfServiceClient: UserSelfServiceClient;

  constructor(
    @inject(UserSelfServiceClient)
    userSelfServiceClient: UserSelfServiceClient,
  ) {
    this.#userSelfServiceClient = userSelfServiceClient;
  }

  @OasOperationId('resetPassword')
  @OasSummary('Set a new password with the token from a reset mail')
  @OasTag(PASSWORD_RESETS_TAG)
  @OasRequestBody(passwordResetRequestBodyObject)
  @OasResponse(HttpStatusCode.NO_CONTENT, passwordResetResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(HttpStatusCode.PAYLOAD_TOO_LARGE, contentTooLargeResponseObject)
  @OasResponse(
    HttpStatusCode.UNSUPPORTED_MEDIA_TYPE,
    unsupportedMediaTypeResponseObject,
  )
  @OasResponse(
    HttpStatusCode.UNPROCESSABLE_ENTITY,
    unprocessablePasswordResetResponseObject,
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
  public async resetPassword(
    @ValidatedBody() reset: PasswordReset,
    @ClientAddress() clientAddress: string,
  ): Promise<void> {
    await callGrpcUnary(
      this.#userSelfServiceClient.resetPassword.bind(
        this.#userSelfServiceClient,
      ),
      {
        clientAddress,
        password: reset.password,
        token: reset.token,
      },
      AUTH_GRPC_TIMEOUT_MILLISECONDS,
    );
  }
}
