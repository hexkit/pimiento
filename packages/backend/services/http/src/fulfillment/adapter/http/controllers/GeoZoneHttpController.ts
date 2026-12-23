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
  type AddGeoZonesResponse,
  type GeoZone as GeoZoneMessage,
  type SearchGeoZonesResponse,
  ServiceZoneServiceClient,
} from '@pimiento/backend-fulfillment-grpc';
import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type GeoZone,
  type GeoZoneAddition,
  type GeoZoneList,
  type GeoZonePage,
} from '@pimiento/backend-http';
import { inject } from 'inversify';

import {
  pageParameterObject,
  pageSizeParameterObject,
} from '../../../../http/adapter/open-api/data/paginationParameterObjects.js';
import { geoZoneAdditionRequestBodyObject } from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import {
  authenticationRequiredResponseObject,
  geoZoneAdditionBadRequestResponseObject,
  contentTooLargeResponseObject,
  fulfillmentServiceUnavailableResponseObject,
  geoZoneNotFoundResponseObject,
  geoZoneSearchBadRequestResponseObject,
  internalServerErrorResponseObject,
  noBodyBadRequestResponseObject,
  serviceZoneNotFoundResponseObject,
  storeManagementForbiddenResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { StoreManagerOrAdminUserGuard } from '../../../../stores/adapter/http/guards/StoreManagerOrAdminUserGuard.js';
import { storeIdParameterObject } from '../../../../stores/adapter/open-api/data/storeParameterObjects.js';
import { FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/fulfillmentGrpcTimeoutMilliseconds.js';
import {
  fulfillmentSetIdParameterObject,
  geoZoneIdParameterObject,
  serviceZoneIdParameterObject,
} from '../../open-api/data/fulfillmentParameterObjects.js';
import {
  addedGeoZonesResponseObject,
  deletedGeoZoneResponseObject,
  geoZonePageResponseObject,
} from '../../open-api/data/fulfillmentResponseObjects.js';
import { buildGrpcCreateGeoZone } from '../calculations/buildGrpcCreateGeoZone.js';
import { buildHttpGeoZone } from '../calculations/buildHttpGeoZone.js';
import { type GeoZoneSearchParameters } from '../models/GeoZoneSearchParameters.js';

const FULFILLMENT_SET_ID_PARAMETER: string = 'fulfillmentSetId';
const FULFILLMENT_TAG: string = 'fulfillment';
const GEO_ZONE_ID_PARAMETER: string = 'geoZoneId';
const SERVICE_ZONE_ID_PARAMETER: string = 'serviceZoneId';
const STORE_ID_PARAMETER: string = 'storeId';

@Controller(
  '/v1/stores/:storeId/fulfillment-sets/:fulfillmentSetId/service-zones/:serviceZoneId/geo-zones',
)
export class GeoZoneHttpController {
  readonly #serviceZoneServiceClient: ServiceZoneServiceClient;

  constructor(
    @inject(ServiceZoneServiceClient)
    serviceZoneServiceClient: ServiceZoneServiceClient,
  ) {
    this.#serviceZoneServiceClient = serviceZoneServiceClient;
  }

  @OasOperationId('addGeoZones')
  @OasSummary(
    'Add up to 50 geo zones to a service zone, as an admin or a manager of the store',
  )
  @OasTag(FULFILLMENT_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(fulfillmentSetIdParameterObject)
  @OasParameter(serviceZoneIdParameterObject)
  @OasRequestBody(geoZoneAdditionRequestBodyObject)
  @OasResponse(HttpStatusCode.CREATED, addedGeoZonesResponseObject)
  @OasResponse(
    HttpStatusCode.BAD_REQUEST,
    geoZoneAdditionBadRequestResponseObject,
  )
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, serviceZoneNotFoundResponseObject)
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
  public async addGeoZones(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: FULFILLMENT_SET_ID_PARAMETER }) fulfillmentSetId: string,
    @Params({ name: SERVICE_ZONE_ID_PARAMETER }) serviceZoneId: string,
    @ValidatedBody() geoZoneAddition: GeoZoneAddition,
  ): Promise<GeoZoneList> {
    const response: AddGeoZonesResponse = await callGrpcUnary(
      this.#serviceZoneServiceClient.addGeoZones.bind(
        this.#serviceZoneServiceClient,
      ),
      {
        fulfillmentSetId,
        geoZones: geoZoneAddition.geoZones.map(buildGrpcCreateGeoZone),
        serviceZoneId,
        storeId,
      },
      FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return {
      geoZones: response.geoZones.map(buildHttpGeoZone),
    };
  }

  @OasOperationId('deleteGeoZone')
  @OasSummary(
    'Delete a geo zone of a service zone, as an admin or a manager of the store',
  )
  @OasTag(FULFILLMENT_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(fulfillmentSetIdParameterObject)
  @OasParameter(serviceZoneIdParameterObject)
  @OasParameter(geoZoneIdParameterObject)
  @OasResponse(HttpStatusCode.NO_CONTENT, deletedGeoZoneResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, noBodyBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, geoZoneNotFoundResponseObject)
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    fulfillmentServiceUnavailableResponseObject,
  )
  @Delete('/:geoZoneId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  @StatusCode(HttpStatusCode.NO_CONTENT)
  public async deleteGeoZone(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: FULFILLMENT_SET_ID_PARAMETER }) fulfillmentSetId: string,
    @Params({ name: SERVICE_ZONE_ID_PARAMETER }) serviceZoneId: string,
    @Params({ name: GEO_ZONE_ID_PARAMETER }) geoZoneId: string,
  ): Promise<void> {
    await callGrpcUnary(
      this.#serviceZoneServiceClient.deleteGeoZone.bind(
        this.#serviceZoneServiceClient,
      ),
      { fulfillmentSetId, id: geoZoneId, serviceZoneId, storeId },
      FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
    );
  }

  @OasOperationId('searchGeoZones')
  @OasSummary(
    'List the geo zones of a service zone, one page at a time, as an admin or a manager of the store',
  )
  @OasTag(FULFILLMENT_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(fulfillmentSetIdParameterObject)
  @OasParameter(serviceZoneIdParameterObject)
  @OasParameter(pageParameterObject)
  @OasParameter(pageSizeParameterObject)
  @OasResponse(HttpStatusCode.OK, geoZonePageResponseObject)
  @OasResponse(
    HttpStatusCode.BAD_REQUEST,
    geoZoneSearchBadRequestResponseObject,
  )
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
  @Get()
  @UseGuard(StoreManagerOrAdminUserGuard)
  public async searchGeoZones(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: FULFILLMENT_SET_ID_PARAMETER }) fulfillmentSetId: string,
    @Params({ name: SERVICE_ZONE_ID_PARAMETER }) serviceZoneId: string,
    @ValidatedQuery() parameters: GeoZoneSearchParameters,
  ): Promise<GeoZonePage> {
    const page: number = parameters.page ?? DEFAULT_PAGE;
    const pageSize: number = parameters.pageSize ?? DEFAULT_PAGE_SIZE;

    const response: SearchGeoZonesResponse = await callGrpcUnary(
      this.#serviceZoneServiceClient.searchGeoZones.bind(
        this.#serviceZoneServiceClient,
      ),
      { fulfillmentSetId, page, pageSize, serviceZoneId, storeId },
      FULFILLMENT_GRPC_TIMEOUT_MILLISECONDS,
    );

    return {
      items: response.geoZones.map((geoZone: GeoZoneMessage): GeoZone =>
        buildHttpGeoZone(geoZone),
      ),
      page,
      pageSize,
    };
  }
}
