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
import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type TaxZone,
  type TaxZoneCreation,
  type TaxZonePage,
  type TaxZoneUpdate,
} from '@pimiento/backend-http';
import {
  type CreateManyTaxZoneResponse,
  type TaxZone as TaxZoneMessage,
  TaxZoneServiceClient,
  type UpdateTaxZoneResponse,
  type FindManyTaxZoneResponse,
} from '@pimiento/backend-tax-grpc';
import { inject } from 'inversify';

import { readOneOrManyQueryValues } from '../../../../http/adapter/http/calculations/readOneOrManyQueryValues.js';
import {
  pageParameterObject,
  pageSizeParameterObject,
} from '../../../../http/adapter/open-api/data/paginationParameterObjects.js';
import {
  taxZoneCreationRequestBodyObject,
  taxZoneUpdateRequestBodyObject,
} from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import {
  authenticationRequiredResponseObject,
  internalServerErrorResponseObject,
  noBodyBadRequestResponseObject,
  storeManagementForbiddenResponseObject,
  storeResourceCreationNotFoundResponseObject,
  storeResourceSearchNotFoundResponseObject,
  taxNameSearchBadRequestResponseObject,
  taxServiceUnavailableResponseObject,
  taxZoneBadRequestResponseObject,
  taxZoneContentTooLargeResponseObject,
  taxZoneDeletionConflictResponseObject,
  taxZoneNotFoundResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { StoreManagerOrAdminUserGuard } from '../../../../stores/adapter/http/guards/StoreManagerOrAdminUserGuard.js';
import { storeIdParameterObject } from '../../../../stores/adapter/open-api/data/storeParameterObjects.js';
import { TAX_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/taxGrpcTimeoutMilliseconds.js';
import {
  taxZoneIdParameterObject,
  taxZoneIdsParameterObject,
  taxZoneNameLikeParameterObject,
} from '../../open-api/data/taxParameterObjects.js';
import {
  createdTaxZoneResponseObject,
  deletedTaxZoneResponseObject,
  updatedTaxZoneResponseObject,
  taxZonePageResponseObject,
} from '../../open-api/data/taxResponseObjects.js';
import { buildGrpcTaxZoneArea } from '../calculations/buildGrpcTaxZoneArea.js';
import { buildHttpTaxZone } from '../calculations/buildHttpTaxZone.js';
import { type TaxNameSearchParameters } from '../models/TaxNameSearchParameters.js';

const TAX_ZONE_ID_PARAMETER: string = 'taxZoneId';
const TAXES_TAG: string = 'taxes';
const STORE_ID_PARAMETER: string = 'storeId';

@Controller('/v1/stores/:storeId/tax-zones')
export class TaxZoneHttpController {
  readonly #taxZoneServiceClient: TaxZoneServiceClient;

  constructor(
    @inject(TaxZoneServiceClient)
    taxZoneServiceClient: TaxZoneServiceClient,
  ) {
    this.#taxZoneServiceClient = taxZoneServiceClient;
  }

  @OasOperationId('createTaxZone')
  @OasSummary(
    'Create a tax zone of a store, as an admin or a manager of the store',
  )
  @OasTag(TAXES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasRequestBody(taxZoneCreationRequestBodyObject)
  @OasResponse(HttpStatusCode.CREATED, createdTaxZoneResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, taxZoneBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(
    HttpStatusCode.NOT_FOUND,
    storeResourceCreationNotFoundResponseObject,
  )
  @OasResponse(
    HttpStatusCode.PAYLOAD_TOO_LARGE,
    taxZoneContentTooLargeResponseObject,
  )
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
    taxServiceUnavailableResponseObject,
  )
  @Post()
  @UseGuard(StoreManagerOrAdminUserGuard)
  @StatusCode(HttpStatusCode.CREATED)
  public async createTaxZone(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedBody() taxZoneCreation: TaxZoneCreation,
  ): Promise<TaxZone> {
    const response: CreateManyTaxZoneResponse = await callGrpcUnary(
      this.#taxZoneServiceClient.createMany.bind(this.#taxZoneServiceClient),
      {
        storeId,
        taxZones: [
          {
            areas: taxZoneCreation.areas.map(buildGrpcTaxZoneArea),
            name: taxZoneCreation.name,
          },
        ],
      },
      TAX_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpTaxZone(response.taxZones[0]);
  }

  @OasOperationId('deleteTaxZone')
  @OasSummary(
    'Delete a tax zone of a store, as an admin or a manager of the store',
  )
  @OasTag(TAXES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(taxZoneIdParameterObject)
  @OasResponse(HttpStatusCode.NO_CONTENT, deletedTaxZoneResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, noBodyBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, taxZoneNotFoundResponseObject)
  @OasResponse(HttpStatusCode.CONFLICT, taxZoneDeletionConflictResponseObject)
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    taxServiceUnavailableResponseObject,
  )
  @Delete('/:taxZoneId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  @StatusCode(HttpStatusCode.NO_CONTENT)
  public async deleteTaxZone(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: TAX_ZONE_ID_PARAMETER }) taxZoneId: string,
  ): Promise<void> {
    await callGrpcUnary(
      this.#taxZoneServiceClient.deleteMany.bind(this.#taxZoneServiceClient),
      { ids: [taxZoneId], storeId },
      TAX_GRPC_TIMEOUT_MILLISECONDS,
    );
  }

  @OasOperationId('searchTaxZones')
  @OasSummary(
    'Search the tax zones of a store by name, one page at a time, as an admin or a manager of the store',
  )
  @OasTag(TAXES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(taxZoneNameLikeParameterObject)
  @OasParameter(taxZoneIdsParameterObject)
  @OasParameter(pageParameterObject)
  @OasParameter(pageSizeParameterObject)
  @OasResponse(HttpStatusCode.OK, taxZonePageResponseObject)
  @OasResponse(
    HttpStatusCode.BAD_REQUEST,
    taxNameSearchBadRequestResponseObject,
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
    taxServiceUnavailableResponseObject,
  )
  @Get()
  @UseGuard(StoreManagerOrAdminUserGuard)
  public async searchTaxZones(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedQuery() parameters: TaxNameSearchParameters,
  ): Promise<TaxZonePage> {
    const page: number = parameters.page ?? DEFAULT_PAGE;
    const pageSize: number = parameters.pageSize ?? DEFAULT_PAGE_SIZE;

    const response: FindManyTaxZoneResponse = await callGrpcUnary(
      this.#taxZoneServiceClient.findMany.bind(this.#taxZoneServiceClient),
      {
        filters: {
          ids: readOneOrManyQueryValues(parameters.ids),
          nameLike: parameters.nameLike,
          storeIds: [storeId],
        },
        pagination: { page, pageSize },
      },
      TAX_GRPC_TIMEOUT_MILLISECONDS,
    );

    return {
      items: response.taxZones.map((taxZone: TaxZoneMessage): TaxZone =>
        buildHttpTaxZone(taxZone),
      ),
      page,
      pageSize,
    };
  }

  @OasOperationId('updateTaxZone')
  @OasSummary(
    'Change a tax zone of a store, as an admin or a manager of the store',
  )
  @OasTag(TAXES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(taxZoneIdParameterObject)
  @OasRequestBody(taxZoneUpdateRequestBodyObject)
  @OasResponse(HttpStatusCode.OK, updatedTaxZoneResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, taxZoneBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, taxZoneNotFoundResponseObject)
  @OasResponse(
    HttpStatusCode.PAYLOAD_TOO_LARGE,
    taxZoneContentTooLargeResponseObject,
  )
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
    taxServiceUnavailableResponseObject,
  )
  @Patch('/:taxZoneId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  public async updateTaxZone(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: TAX_ZONE_ID_PARAMETER }) taxZoneId: string,
    @ValidatedBody() taxZoneUpdate: TaxZoneUpdate,
  ): Promise<TaxZone> {
    const response: UpdateTaxZoneResponse = await callGrpcUnary(
      this.#taxZoneServiceClient.update.bind(this.#taxZoneServiceClient),
      {
        areas:
          taxZoneUpdate.areas === undefined
            ? undefined
            : { values: taxZoneUpdate.areas.map(buildGrpcTaxZoneArea) },
        id: taxZoneId,
        name: taxZoneUpdate.name,
        storeId,
      },
      TAX_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpTaxZone(response.taxZone);
  }
}
