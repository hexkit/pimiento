import 'reflect-metadata';

import {
  Controller,
  Delete,
  Get,
  HttpStatusCode,
  Params,
  Patch,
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
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from '@pimiento/backend-common';
import {
  type CreateManyFulfillmentSetResponse,
  type FulfillmentSet as FulfillmentSetMessage,
  FulfillmentSetServiceClient,
  type FindManyFulfillmentSetResponse,
  type UpdateFulfillmentSetResponse,
} from '@pimiento/backend-fulfillment-grpc';
import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type FulfillmentSet,
  type FulfillmentSetCreation,
  type FulfillmentSetPage,
  type FulfillmentSetUpdate,
} from '@pimiento/backend-http';
import { inject } from 'inversify';

import { readOneOrManyQueryValues } from '../../../../http/adapter/http/calculations/readOneOrManyQueryValues.js';
import {
  pageParameterObject,
  pageSizeParameterObject,
} from '../../../../http/adapter/open-api/data/paginationParameterObjects.js';
import {
  fulfillmentSetCreationRequestBodyObject,
  fulfillmentSetUpdateRequestBodyObject,
} from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import {
  authenticationRequiredResponseObject,
  badRequestResponseObject,
  contentTooLargeResponseObject,
  fulfillmentSearchBadRequestResponseObject,
  fulfillmentServiceUnavailableResponseObject,
  fulfillmentSetCreationNotFoundResponseObject,
  fulfillmentSetUpdateNotFoundResponseObject,
  fulfillmentSetNotFoundResponseObject,
  storeResourceSearchNotFoundResponseObject,
  internalServerErrorResponseObject,
  noBodyBadRequestResponseObject,
  storeManagementForbiddenResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { StoreManagerOrAdminUserGuard } from '../../../../stores/adapter/http/guards/StoreManagerOrAdminUserGuard.js';
import { storeIdParameterObject } from '../../../../stores/adapter/open-api/data/storeParameterObjects.js';
import { FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/fulfillmentGrpcTimeoutMilliseconds.js';
import {
  fulfillmentSetIdParameterObject,
  fulfillmentSetIdsParameterObject,
  fulfillmentSetNameLikeParameterObject,
  fulfillmentSetStockLocationIdsParameterObject,
} from '../../open-api/data/fulfillmentParameterObjects.js';
import {
  createdFulfillmentSetResponseObject,
  deletedFulfillmentSetResponseObject,
  fulfillmentSetPageResponseObject,
  updatedFulfillmentSetResponseObject,
} from '../../open-api/data/fulfillmentResponseObjects.js';
import { buildHttpFulfillmentSet } from '../calculations/buildHttpFulfillmentSet.js';
import { type FulfillmentSetSearchParameters } from '../models/FulfillmentSetSearchParameters.js';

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
        fulfillmentSets: [
          {
            name: fulfillmentSetCreation.name,
            stockLocationId: fulfillmentSetCreation.stockLocationId,
            storeId,
          },
        ],
      },
      FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpFulfillmentSet(response.fulfillmentSets[0]);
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

  @OasOperationId('searchFulfillmentSets')
  @OasSummary(
    'Search the fulfillment sets of a store by name, one page at a time, as an admin or a manager of the store',
  )
  @OasTag(FULFILLMENT_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(fulfillmentSetNameLikeParameterObject)
  @OasParameter(fulfillmentSetIdsParameterObject)
  @OasParameter(fulfillmentSetStockLocationIdsParameterObject)
  @OasParameter(pageParameterObject)
  @OasParameter(pageSizeParameterObject)
  @OasResponse(HttpStatusCode.OK, fulfillmentSetPageResponseObject)
  @OasResponse(
    HttpStatusCode.BAD_REQUEST,
    fulfillmentSearchBadRequestResponseObject,
  )
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(
    HttpStatusCode.NOT_FOUND,
    storeResourceSearchNotFoundResponseObject,
  )
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    fulfillmentServiceUnavailableResponseObject,
  )
  @Get()
  @UseGuard(StoreManagerOrAdminUserGuard)
  public async searchFulfillmentSets(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedQuery() parameters: FulfillmentSetSearchParameters,
  ): Promise<FulfillmentSetPage> {
    const page: number = parameters.page ?? DEFAULT_PAGE;
    const pageSize: number = parameters.pageSize ?? DEFAULT_PAGE_SIZE;

    const response: FindManyFulfillmentSetResponse = await callGrpcUnary(
      this.#fulfillmentSetServiceClient.findMany.bind(
        this.#fulfillmentSetServiceClient,
      ),
      {
        filters: {
          ids: readOneOrManyQueryValues(parameters.ids),
          nameLike: parameters.nameLike,
          stockLocationIds: readOneOrManyQueryValues(
            parameters.stockLocationIds,
          ),
          storeIds: [storeId],
        },
        pagination: { page, pageSize },
      },
      FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return {
      items: response.fulfillmentSets.map(
        (fulfillmentSet: FulfillmentSetMessage): FulfillmentSet =>
          buildHttpFulfillmentSet(fulfillmentSet),
      ),
      page,
      pageSize,
    };
  }

  @OasOperationId('updateFulfillmentSet')
  @OasSummary(
    'Update a fulfillment set of a store, as an admin or a manager of the store',
  )
  @OasTag(FULFILLMENT_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(fulfillmentSetIdParameterObject)
  @OasRequestBody(fulfillmentSetUpdateRequestBodyObject)
  @OasResponse(HttpStatusCode.OK, updatedFulfillmentSetResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(
    HttpStatusCode.NOT_FOUND,
    fulfillmentSetUpdateNotFoundResponseObject,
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
  @Patch('/:fulfillmentSetId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  public async updateFulfillmentSet(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: FULFILLMENT_SET_ID_PARAMETER }) fulfillmentSetId: string,
    @ValidatedBody() fulfillmentSetUpdate: FulfillmentSetUpdate,
  ): Promise<FulfillmentSet> {
    const response: UpdateFulfillmentSetResponse = await callGrpcUnary(
      this.#fulfillmentSetServiceClient.update.bind(
        this.#fulfillmentSetServiceClient,
      ),
      {
        id: fulfillmentSetId,
        name: fulfillmentSetUpdate.name,
        stockLocationId: fulfillmentSetUpdate.stockLocationId,
        storeId,
      },
      FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpFulfillmentSet(response.fulfillmentSet);
  }
}
