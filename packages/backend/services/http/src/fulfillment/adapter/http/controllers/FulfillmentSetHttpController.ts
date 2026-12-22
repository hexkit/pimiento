import 'reflect-metadata';

import {
  Controller,
  Delete,
  HttpStatusCode,
  Params,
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
import { ValidatedBody } from '@inversifyjs/open-api-validation';
import {
  type CreateManyFulfillmentSetResponse,
  FulfillmentSetServiceClient,
} from '@pimiento/backend-fulfillment-grpc';
import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type FulfillmentSet,
  type FulfillmentSetCreation,
} from '@pimiento/backend-http';
import { inject } from 'inversify';

import { fulfillmentSetCreationRequestBodyObject } from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import {
  authenticationRequiredResponseObject,
  badRequestResponseObject,
  contentTooLargeResponseObject,
  fulfillmentServiceUnavailableResponseObject,
  fulfillmentSetCreationNotFoundResponseObject,
  fulfillmentSetNotFoundResponseObject,
  internalServerErrorResponseObject,
  noBodyBadRequestResponseObject,
  storeManagementForbiddenResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { StoreManagerOrAdminUserGuard } from '../../../../stores/adapter/http/guards/StoreManagerOrAdminUserGuard.js';
import { storeIdParameterObject } from '../../../../stores/adapter/open-api/data/storeParameterObjects.js';
import { FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/fulfillmentGrpcTimeoutMilliseconds.js';
import { fulfillmentSetIdParameterObject } from '../../open-api/data/fulfillmentParameterObjects.js';
import {
  createdFulfillmentSetResponseObject,
  deletedFulfillmentSetResponseObject,
} from '../../open-api/data/fulfillmentResponseObjects.js';
import { buildHttpFulfillmentSet } from '../calculations/buildHttpFulfillmentSet.js';

const FULFILLMENT_SET_ID_PARAMETER: string = 'fulfillmentSetId';
const FULFILLMENT_TAG: string = 'fulfillment';
const STORE_ID_PARAMETER: string = 'storeId';

@Controller('/v1/stores/:storeId/fulfillment-sets')
export class FulfillmentSetHttpController {
  readonly #fulfillmentSetServiceClient: FulfillmentSetServiceClient;

  constructor(
    @inject(FulfillmentSetServiceClient)
    fulfillmentSetServiceClient: FulfillmentSetServiceClient,
  ) {
    this.#fulfillmentSetServiceClient = fulfillmentSetServiceClient;
  }

  @OasOperationId('createFulfillmentSet')
  @OasSummary(
    'Create a fulfillment set of a store, as an admin or a manager of the store',
  )
  @OasTag(FULFILLMENT_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasRequestBody(fulfillmentSetCreationRequestBodyObject)
  @OasResponse(HttpStatusCode.CREATED, createdFulfillmentSetResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(
    HttpStatusCode.NOT_FOUND,
    fulfillmentSetCreationNotFoundResponseObject,
  )
  @OasResponse(HttpStatusCode.PAYLOAD_TOO_LARGE, contentTooLargeResponseObject)
  @OasResponse(
    HttpStatusCode.UNSUPPORTED_MEDIA_TYPE,
    unsupportedMediaTypeResponseObject,
  )
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    fulfillmentServiceUnavailableResponseObject,
  )
  @Post()
  @UseGuard(StoreManagerOrAdminUserGuard)
  @StatusCode(HttpStatusCode.CREATED)
  public async createFulfillmentSet(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedBody() fulfillmentSetCreation: FulfillmentSetCreation,
  ): Promise<FulfillmentSet> {
    const response: CreateManyFulfillmentSetResponse = await callGrpcUnary(
      this.#fulfillmentSetServiceClient.createMany.bind(
        this.#fulfillmentSetServiceClient,
      ),
      {
        fulfillmentSets: [{ name: fulfillmentSetCreation.name, storeId }],
      },
      FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpFulfillmentSet(response.fulfillmentSets);
  }

  @OasOperationId('deleteFulfillmentSet')
  @OasSummary(
    'Delete a fulfillment set of a store, as an admin or a manager of the store',
  )
  @OasTag(FULFILLMENT_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(fulfillmentSetIdParameterObject)
  @OasResponse(HttpStatusCode.NO_CONTENT, deletedFulfillmentSetResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, noBodyBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, fulfillmentSetNotFoundResponseObject)
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    fulfillmentServiceUnavailableResponseObject,
  )
  @Delete('/:fulfillmentSetId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  @StatusCode(HttpStatusCode.NO_CONTENT)
  public async deleteFulfillmentSet(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: FULFILLMENT_SET_ID_PARAMETER }) fulfillmentSetId: string,
  ): Promise<void> {
    await callGrpcUnary(
      this.#fulfillmentSetServiceClient.deleteMany.bind(
        this.#fulfillmentSetServiceClient,
      ),
      { ids: [fulfillmentSetId], storeId },
      FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
    );
  }
}
