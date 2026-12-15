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
import { UserSelfServiceInputPort } from '@pimiento/backend-auth-application';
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
import { passwordResetRequestAcceptedResponseObject } from '../../open-api/data/userResponseObjects.js';

const PASSWORD_RESETS_TAG: string = 'password-resets';

@Controller('/v1/password-reset-requests')
export class PasswordResetRequestHttpController {
  constructor(
    @inject(UserSelfServiceInputPort)
    private readonly userSelfServiceInputPort: UserSelfServiceInputPort,
  ) {}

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
    await this.userSelfServiceInputPort.requestPasswordReset({
      clientAddress,
      email: request.email,
    });
  }
}
