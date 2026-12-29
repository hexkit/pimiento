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
  type Tax,
  type TaxCreation,
  type TaxPage,
  type TaxUpdate,
} from '@pimiento/backend-http';
import {
  type CreateManyTaxResponse,
  type Tax as TaxMessage,
  TaxServiceClient,
  type UpdateTaxResponse,
  type FindManyTaxResponse,
} from '@pimiento/backend-tax-grpc';
import { inject } from 'inversify';

import { readOneOrManyQueryValues } from '../../../../http/adapter/http/calculations/readOneOrManyQueryValues.js';
import {
  pageParameterObject,
  pageSizeParameterObject,
} from '../../../../http/adapter/open-api/data/paginationParameterObjects.js';
import {
  taxCreationRequestBodyObject,
  taxUpdateRequestBodyObject,
} from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import {
  authenticationRequiredResponseObject,
  internalServerErrorResponseObject,
  noBodyBadRequestResponseObject,
  storeManagementForbiddenResponseObject,
  storeResourceSearchNotFoundResponseObject,
  taxBadRequestResponseObject,
  taxContentTooLargeResponseObject,
  taxCreationNotFoundResponseObject,
  taxDeletionConflictResponseObject,
  taxNameSearchBadRequestResponseObject,
  taxNotFoundResponseObject,
  taxRelationCycleConflictResponseObject,
  taxServiceUnavailableResponseObject,
  taxUpdateNotFoundResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { StoreManagerOrAdminUserGuard } from '../../../../stores/adapter/http/guards/StoreManagerOrAdminUserGuard.js';
import { storeIdParameterObject } from '../../../../stores/adapter/open-api/data/storeParameterObjects.js';
import { TAX_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/taxGrpcTimeoutMilliseconds.js';
import {
  taxIdParameterObject,
  taxIdsParameterObject,
  taxNameLikeParameterObject,
} from '../../open-api/data/taxParameterObjects.js';
import {
  createdTaxResponseObject,
  deletedTaxResponseObject,
  updatedTaxResponseObject,
  taxPageResponseObject,
} from '../../open-api/data/taxResponseObjects.js';
import { buildGrpcCreateTax } from '../calculations/buildGrpcCreateTax.js';
import { buildGrpcUpdateTaxRequest } from '../calculations/buildGrpcUpdateTaxRequest.js';
import { buildHttpTax } from '../calculations/buildHttpTax.js';
import { type TaxNameSearchParameters } from '../models/TaxNameSearchParameters.js';

const TAX_ID_PARAMETER: string = 'taxId';
const TAXES_TAG: string = 'taxes';
const STORE_ID_PARAMETER: string = 'storeId';

@Controller('/v1/stores/:storeId/taxes')
export class TaxHttpController {
  readonly #taxServiceClient: TaxServiceClient;

  constructor(
    @inject(TaxServiceClient)
    taxServiceClient: TaxServiceClient,
  ) {
    this.#taxServiceClient = taxServiceClient;
  }

  @OasOperationId('createTax')
  @OasSummary('Create a tax of a store, as an admin or a manager of the store')
  @OasTag(TAXES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasRequestBody(taxCreationRequestBodyObject)
  @OasResponse(HttpStatusCode.CREATED, createdTaxResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, taxBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, taxCreationNotFoundResponseObject)
  @OasResponse(
    HttpStatusCode.PAYLOAD_TOO_LARGE,
    taxContentTooLargeResponseObject,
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
  public async createTax(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedBody() taxCreation: TaxCreation,
  ): Promise<Tax> {
    const response: CreateManyTaxResponse = await callGrpcUnary(
      this.#taxServiceClient.createMany.bind(this.#taxServiceClient),
      { storeId, taxes: [buildGrpcCreateTax(taxCreation)] },
      TAX_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpTax(response.taxes[0]);
  }

  @OasOperationId('deleteTax')
  @OasSummary(
    'Delete a tax of a store with its tax rules, as an admin or a manager of the store',
  )
  @OasTag(TAXES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(taxIdParameterObject)
  @OasResponse(HttpStatusCode.NO_CONTENT, deletedTaxResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, noBodyBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, taxNotFoundResponseObject)
  @OasResponse(HttpStatusCode.CONFLICT, taxDeletionConflictResponseObject)
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    taxServiceUnavailableResponseObject,
  )
  @Delete('/:taxId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  @StatusCode(HttpStatusCode.NO_CONTENT)
  public async deleteTax(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: TAX_ID_PARAMETER }) taxId: string,
  ): Promise<void> {
    await callGrpcUnary(
      this.#taxServiceClient.deleteMany.bind(this.#taxServiceClient),
      { ids: [taxId], storeId },
      TAX_GRPC_TIMEOUT_MILLISECONDS,
    );
  }

  @OasOperationId('searchTaxes')
  @OasSummary(
    'Search the taxes of a store by name, one page at a time, as an admin or a manager of the store',
  )
  @OasTag(TAXES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(taxNameLikeParameterObject)
  @OasParameter(taxIdsParameterObject)
  @OasParameter(pageParameterObject)
  @OasParameter(pageSizeParameterObject)
  @OasResponse(HttpStatusCode.OK, taxPageResponseObject)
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
  public async searchTaxes(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedQuery() parameters: TaxNameSearchParameters,
  ): Promise<TaxPage> {
    const page: number = parameters.page ?? DEFAULT_PAGE;
    const pageSize: number = parameters.pageSize ?? DEFAULT_PAGE_SIZE;

    const response: FindManyTaxResponse = await callGrpcUnary(
      this.#taxServiceClient.findMany.bind(this.#taxServiceClient),
      {
        filters: {
          ids: readOneOrManyQueryValues(parameters.ids),
          nameLike: parameters.nameLike,
          storeIds: [storeId],
          taxZoneIds: [],
        },
        pagination: { page, pageSize },
      },
      TAX_GRPC_TIMEOUT_MILLISECONDS,
    );

    return {
      items: response.taxes.map((tax: TaxMessage): Tax => buildHttpTax(tax)),
      page,
      pageSize,
    };
  }

  @OasOperationId('updateTax')
  @OasSummary('Change a tax of a store, as an admin or a manager of the store')
  @OasTag(TAXES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(taxIdParameterObject)
  @OasRequestBody(taxUpdateRequestBodyObject)
  @OasResponse(HttpStatusCode.OK, updatedTaxResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, taxBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, taxUpdateNotFoundResponseObject)
  @OasResponse(HttpStatusCode.CONFLICT, taxRelationCycleConflictResponseObject)
  @OasResponse(
    HttpStatusCode.PAYLOAD_TOO_LARGE,
    taxContentTooLargeResponseObject,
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
  @Patch('/:taxId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  public async updateTax(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: TAX_ID_PARAMETER }) taxId: string,
    @ValidatedBody() taxUpdate: TaxUpdate,
  ): Promise<Tax> {
    const response: UpdateTaxResponse = await callGrpcUnary(
      this.#taxServiceClient.update.bind(this.#taxServiceClient),
      buildGrpcUpdateTaxRequest({ id: taxId, storeId }, taxUpdate),
      TAX_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpTax(response.tax);
  }
}
