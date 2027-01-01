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
  type CreateManyStockLocationResponse,
  type StockLocation as StockLocationMessage,
  StockLocationServiceClient,
  type UpdateStockLocationResponse,
  type FindManyStockLocationResponse,
} from '@pimiento/backend-fulfillment-grpc';
import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type StockLocation,
  type StockLocationCreation,
  type StockLocationPage,
  type StockLocationUpdate,
} from '@pimiento/backend-http';
import { inject } from 'inversify';

import { readOneOrManyQueryValues } from '../../../../http/adapter/http/calculations/readOneOrManyQueryValues.js';
import {
  pageParameterObject,
  pageSizeParameterObject,
} from '../../../../http/adapter/open-api/data/paginationParameterObjects.js';
import {
  stockLocationCreationRequestBodyObject,
  stockLocationUpdateRequestBodyObject,
} from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import {
  authenticationRequiredResponseObject,
  badRequestResponseObject,
  contentTooLargeResponseObject,
  fulfillmentSearchBadRequestResponseObject,
  fulfillmentServiceUnavailableResponseObject,
  storeResourceCreationNotFoundResponseObject,
  stockLocationInUseConflictResponseObject,
  stockLocationNotFoundResponseObject,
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
  stockLocationIdParameterObject,
  stockLocationIdsParameterObject,
  stockLocationNameLikeParameterObject,
} from '../../open-api/data/fulfillmentParameterObjects.js';
import {
  createdStockLocationResponseObject,
  deletedStockLocationResponseObject,
  updatedStockLocationResponseObject,
  stockLocationPageResponseObject,
} from '../../open-api/data/fulfillmentResponseObjects.js';
import { buildGrpcStockLocationAddress } from '../calculations/buildGrpcStockLocationAddress.js';
import { buildHttpStockLocation } from '../calculations/buildHttpStockLocation.js';
import { type FulfillmentNameSearchParameters } from '../models/FulfillmentNameSearchParameters.js';

const STOCK_LOCATION_ID_PARAMETER: string = 'stockLocationId';
const FULFILLMENT_TAG: string = 'fulfillment';
const STORE_ID_PARAMETER: string = 'storeId';

@Controller('/v1/stores/:storeId/stock-locations')
export class StockLocationHttpController {
  readonly #stockLocationServiceClient: StockLocationServiceClient;

  constructor(
    @inject(StockLocationServiceClient)
    stockLocationServiceClient: StockLocationServiceClient,
  ) {
    this.#stockLocationServiceClient = stockLocationServiceClient;
  }

  @OasOperationId('createStockLocation')
  @OasSummary(
    'Create a stock location of a store, as an admin or a manager of the store',
  )
  @OasTag(FULFILLMENT_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasRequestBody(stockLocationCreationRequestBodyObject)
  @OasResponse(HttpStatusCode.CREATED, createdStockLocationResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(
    HttpStatusCode.NOT_FOUND,
    storeResourceCreationNotFoundResponseObject,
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
  public async createStockLocation(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedBody() stockLocationCreation: StockLocationCreation,
  ): Promise<StockLocation> {
    const response: CreateManyStockLocationResponse = await callGrpcUnary(
      this.#stockLocationServiceClient.createMany.bind(
        this.#stockLocationServiceClient,
      ),
      {
        stockLocations: [
          {
            address: buildGrpcStockLocationAddress(
              stockLocationCreation.address,
            ),
            name: stockLocationCreation.name,
            storeId,
          },
        ],
      },
      FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpStockLocation(response.stockLocations[0]);
  }

  @OasOperationId('deleteStockLocation')
  @OasSummary(
    'Delete a stock location of a store, as an admin or a manager of the store',
  )
  @OasTag(FULFILLMENT_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(stockLocationIdParameterObject)
  @OasResponse(HttpStatusCode.NO_CONTENT, deletedStockLocationResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, noBodyBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, stockLocationNotFoundResponseObject)
  @OasResponse(
    HttpStatusCode.CONFLICT,
    stockLocationInUseConflictResponseObject,
  )
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    fulfillmentServiceUnavailableResponseObject,
  )
  @Delete('/:stockLocationId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  @StatusCode(HttpStatusCode.NO_CONTENT)
  public async deleteStockLocation(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: STOCK_LOCATION_ID_PARAMETER }) stockLocationId: string,
  ): Promise<void> {
    await callGrpcUnary(
      this.#stockLocationServiceClient.deleteMany.bind(
        this.#stockLocationServiceClient,
      ),
      { ids: [stockLocationId], storeId },
      FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
    );
  }

  @OasOperationId('searchStockLocations')
  @OasSummary(
    'Search the stock locations of a store by name, one page at a time, as an admin or a manager of the store',
  )
  @OasTag(FULFILLMENT_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(stockLocationNameLikeParameterObject)
  @OasParameter(stockLocationIdsParameterObject)
  @OasParameter(pageParameterObject)
  @OasParameter(pageSizeParameterObject)
  @OasResponse(HttpStatusCode.OK, stockLocationPageResponseObject)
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
  public async searchStockLocations(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedQuery() parameters: FulfillmentNameSearchParameters,
  ): Promise<StockLocationPage> {
    const page: number = parameters.page ?? DEFAULT_PAGE;
    const pageSize: number = parameters.pageSize ?? DEFAULT_PAGE_SIZE;

    const response: FindManyStockLocationResponse = await callGrpcUnary(
      this.#stockLocationServiceClient.findMany.bind(
        this.#stockLocationServiceClient,
      ),
      {
        filters: {
          ids: readOneOrManyQueryValues(parameters.ids),
          nameLike: parameters.nameLike,
          storeIds: [storeId],
        },
        pagination: { page, pageSize },
      },
      FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return {
      items: response.stockLocations.map(
        (stockLocation: StockLocationMessage): StockLocation =>
          buildHttpStockLocation(stockLocation),
      ),
      page,
      pageSize,
    };
  }

  @OasOperationId('updateStockLocation')
  @OasSummary(
    'Update a stock location of a store, as an admin or a manager of the store',
  )
  @OasTag(FULFILLMENT_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(stockLocationIdParameterObject)
  @OasRequestBody(stockLocationUpdateRequestBodyObject)
  @OasResponse(HttpStatusCode.OK, updatedStockLocationResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, stockLocationNotFoundResponseObject)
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
  @Patch('/:stockLocationId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  public async updateStockLocation(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: STOCK_LOCATION_ID_PARAMETER }) stockLocationId: string,
    @ValidatedBody() stockLocationUpdate: StockLocationUpdate,
  ): Promise<StockLocation> {
    const response: UpdateStockLocationResponse = await callGrpcUnary(
      this.#stockLocationServiceClient.update.bind(
        this.#stockLocationServiceClient,
      ),
      {
        address:
          stockLocationUpdate.address === undefined
            ? undefined
            : buildGrpcStockLocationAddress(stockLocationUpdate.address),
        id: stockLocationId,
        name: stockLocationUpdate.name,
        storeId,
      },
      FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpStockLocation(response.stockLocation);
  }
}
