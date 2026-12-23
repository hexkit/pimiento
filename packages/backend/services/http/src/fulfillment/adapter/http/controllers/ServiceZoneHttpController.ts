import 'reflect-metadata';

import {
  Controller,
  Delete,
  Get,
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
import {
  ValidatedBody,
  ValidatedQuery,
} from '@inversifyjs/open-api-validation';
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from '@pimiento/backend-common';
import {
  type CreateManyServiceZoneResponse,
  type FindManyServiceZoneResponse,
  FulfillmentSetServiceClient,
  type ServiceZone as ServiceZoneMessage,
  ServiceZoneServiceClient,
} from '@pimiento/backend-fulfillment-grpc';
import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type ServiceZone,
  type ServiceZoneCreation,
  type ServiceZonePage,
} from '@pimiento/backend-http';
import { inject } from 'inversify';

import { readOneOrManyQueryValues } from '../../../../http/adapter/http/calculations/readOneOrManyQueryValues.js';
import {
  pageParameterObject,
  pageSizeParameterObject,
} from '../../../../http/adapter/open-api/data/paginationParameterObjects.js';
import { serviceZoneCreationRequestBodyObject } from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import {
  authenticationRequiredResponseObject,
  badRequestResponseObject,
  contentTooLargeResponseObject,
  fulfillmentSearchBadRequestResponseObject,
  fulfillmentServiceUnavailableResponseObject,
  fulfillmentSetNotFoundResponseObject,
  internalServerErrorResponseObject,
  noBodyBadRequestResponseObject,
  serviceZoneNotFoundResponseObject,
  storeManagementForbiddenResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { StoreManagerOrAdminUserGuard } from '../../../../stores/adapter/http/guards/StoreManagerOrAdminUserGuard.js';
import { storeIdParameterObject } from '../../../../stores/adapter/open-api/data/storeParameterObjects.js';
import { findFulfillmentSetOrThrow } from '../../grpc/calculations/findFulfillmentSetOrThrow.js';
import { FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/fulfillmentGrpcTimeoutMilliseconds.js';
import {
  fulfillmentSetIdParameterObject,
  serviceZoneIdParameterObject,
  serviceZoneIdsParameterObject,
  serviceZoneNameLikeParameterObject,
} from '../../open-api/data/fulfillmentParameterObjects.js';
import {
  addedServiceZoneResponseObject,
  deletedServiceZoneResponseObject,
  serviceZonePageResponseObject,
} from '../../open-api/data/fulfillmentResponseObjects.js';
import { buildHttpServiceZone } from '../calculations/buildHttpServiceZone.js';
import { type FulfillmentNameSearchParameters } from '../models/FulfillmentNameSearchParameters.js';

const FULFILLMENT_SET_ID_PARAMETER: string = 'fulfillmentSetId';
const FULFILLMENT_TAG: string = 'fulfillment';
const SERVICE_ZONE_ID_PARAMETER: string = 'serviceZoneId';
const STORE_ID_PARAMETER: string = 'storeId';

@Controller(
  '/v1/stores/:storeId/fulfillment-sets/:fulfillmentSetId/service-zones',
)
export class ServiceZoneHttpController {
  readonly #fulfillmentSetServiceClient: FulfillmentSetServiceClient;
  readonly #serviceZoneServiceClient: ServiceZoneServiceClient;

  constructor(
    @inject(FulfillmentSetServiceClient)
    fulfillmentSetServiceClient: FulfillmentSetServiceClient,
    @inject(ServiceZoneServiceClient)
    serviceZoneServiceClient: ServiceZoneServiceClient,
  ) {
    this.#fulfillmentSetServiceClient = fulfillmentSetServiceClient;
    this.#serviceZoneServiceClient = serviceZoneServiceClient;
  }

  @OasOperationId('addServiceZone')
  @OasSummary(
    'Add a service zone to a fulfillment set, as an admin or a manager of the store',
  )
  @OasTag(FULFILLMENT_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(fulfillmentSetIdParameterObject)
  @OasRequestBody(serviceZoneCreationRequestBodyObject)
  @OasResponse(HttpStatusCode.CREATED, addedServiceZoneResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, fulfillmentSetNotFoundResponseObject)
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
  public async addServiceZone(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: FULFILLMENT_SET_ID_PARAMETER }) fulfillmentSetId: string,
    @ValidatedBody() serviceZoneCreation: ServiceZoneCreation,
  ): Promise<ServiceZone> {
    const response: CreateManyServiceZoneResponse = await callGrpcUnary(
      this.#serviceZoneServiceClient.createMany.bind(
        this.#serviceZoneServiceClient,
      ),
      {
        serviceZones: [
          { fulfillmentSetId, geoZones: [], name: serviceZoneCreation.name },
        ],
        storeId,
      },
      FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpServiceZone(response.serviceZones[0]);
  }

  @OasOperationId('deleteServiceZone')
  @OasSummary(
    'Delete a service zone of a fulfillment set, as an admin or a manager of the store',
  )
  @OasTag(FULFILLMENT_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(fulfillmentSetIdParameterObject)
  @OasParameter(serviceZoneIdParameterObject)
  @OasResponse(HttpStatusCode.NO_CONTENT, deletedServiceZoneResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, noBodyBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, serviceZoneNotFoundResponseObject)
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    fulfillmentServiceUnavailableResponseObject,
  )
  @Delete('/:serviceZoneId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  @StatusCode(HttpStatusCode.NO_CONTENT)
  public async deleteServiceZone(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: FULFILLMENT_SET_ID_PARAMETER }) fulfillmentSetId: string,
    @Params({ name: SERVICE_ZONE_ID_PARAMETER }) serviceZoneId: string,
  ): Promise<void> {
    await callGrpcUnary(
      this.#serviceZoneServiceClient.deleteMany.bind(
        this.#serviceZoneServiceClient,
      ),
      { fulfillmentSetId, ids: [serviceZoneId], storeId },
      FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
    );
  }

  @OasOperationId('searchServiceZones')
  @OasSummary(
    'Search the service zones of a fulfillment set by name, one page at a time, as an admin or a manager of the store',
  )
  @OasTag(FULFILLMENT_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(fulfillmentSetIdParameterObject)
  @OasParameter(serviceZoneNameLikeParameterObject)
  @OasParameter(serviceZoneIdsParameterObject)
  @OasParameter(pageParameterObject)
  @OasParameter(pageSizeParameterObject)
  @OasResponse(HttpStatusCode.OK, serviceZonePageResponseObject)
  @OasResponse(
    HttpStatusCode.BAD_REQUEST,
    fulfillmentSearchBadRequestResponseObject,
  )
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
  @Get()
  @UseGuard(StoreManagerOrAdminUserGuard)
  public async searchServiceZones(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: FULFILLMENT_SET_ID_PARAMETER }) fulfillmentSetId: string,
    @ValidatedQuery() parameters: FulfillmentNameSearchParameters,
  ): Promise<ServiceZonePage> {
    const page: number = parameters.page ?? DEFAULT_PAGE;
    const pageSize: number = parameters.pageSize ?? DEFAULT_PAGE_SIZE;

    const response: FindManyServiceZoneResponse = await callGrpcUnary(
      this.#serviceZoneServiceClient.findMany.bind(
        this.#serviceZoneServiceClient,
      ),
      {
        filters: {
          fulfillmentSetIds: [fulfillmentSetId],
          ids: readOneOrManyQueryValues(parameters.ids),
          nameLike: parameters.nameLike,
          storeIds: [storeId],
        },
        pagination: { page, pageSize },
      },
      FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
    );

    if (response.serviceZones.length === 0) {
      await findFulfillmentSetOrThrow(
        this.#fulfillmentSetServiceClient,
        storeId,
        fulfillmentSetId,
      );
    }

    return {
      items: response.serviceZones.map(
        (serviceZone: ServiceZoneMessage): ServiceZone =>
          buildHttpServiceZone(serviceZone),
      ),
      page,
      pageSize,
    };
  }
}
