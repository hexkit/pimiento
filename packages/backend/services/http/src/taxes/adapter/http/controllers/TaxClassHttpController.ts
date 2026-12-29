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
  type TaxClass,
  type TaxClassCreation,
  type TaxClassPage,
  type TaxClassUpdate,
} from '@pimiento/backend-http';
import {
  type CreateManyTaxClassResponse,
  type TaxClass as TaxClassMessage,
  TaxClassServiceClient,
  type UpdateTaxClassResponse,
  type FindManyTaxClassResponse,
} from '@pimiento/backend-tax-grpc';
import { inject } from 'inversify';

import { readOneOrManyQueryValues } from '../../../../http/adapter/http/calculations/readOneOrManyQueryValues.js';
import {
  pageParameterObject,
  pageSizeParameterObject,
} from '../../../../http/adapter/open-api/data/paginationParameterObjects.js';
import {
  taxClassCreationRequestBodyObject,
  taxClassUpdateRequestBodyObject,
} from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import {
  authenticationRequiredResponseObject,
  badRequestResponseObject,
  contentTooLargeResponseObject,
  taxNameSearchBadRequestResponseObject,
  taxClassDeletionConflictResponseObject,
  taxClassNameConflictResponseObject,
  taxServiceUnavailableResponseObject,
  storeResourceCreationNotFoundResponseObject,
  taxClassNotFoundResponseObject,
  storeResourceSearchNotFoundResponseObject,
  internalServerErrorResponseObject,
  noBodyBadRequestResponseObject,
  storeManagementForbiddenResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { StoreManagerOrAdminUserGuard } from '../../../../stores/adapter/http/guards/StoreManagerOrAdminUserGuard.js';
import { storeIdParameterObject } from '../../../../stores/adapter/open-api/data/storeParameterObjects.js';
import { TAX_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/taxGrpcTimeoutMilliseconds.js';
import {
  taxClassIdParameterObject,
  taxClassIdsParameterObject,
  taxClassNameLikeParameterObject,
} from '../../open-api/data/taxParameterObjects.js';
import {
  createdTaxClassResponseObject,
  deletedTaxClassResponseObject,
  renamedTaxClassResponseObject,
  taxClassPageResponseObject,
} from '../../open-api/data/taxResponseObjects.js';
import { buildHttpTaxClass } from '../calculations/buildHttpTaxClass.js';
import { type TaxNameSearchParameters } from '../models/TaxNameSearchParameters.js';

const TAX_CLASS_ID_PARAMETER: string = 'taxClassId';
const TAXES_TAG: string = 'taxes';
const STORE_ID_PARAMETER: string = 'storeId';

@Controller('/v1/stores/:storeId/tax-classes')
export class TaxClassHttpController {
  readonly #taxClassServiceClient: TaxClassServiceClient;

  constructor(
    @inject(TaxClassServiceClient)
    taxClassServiceClient: TaxClassServiceClient,
  ) {
    this.#taxClassServiceClient = taxClassServiceClient;
  }

  @OasOperationId('createTaxClass')
  @OasSummary(
    'Create a tax class of a store, as an admin or a manager of the store',
  )
  @OasTag(TAXES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasRequestBody(taxClassCreationRequestBodyObject)
  @OasResponse(HttpStatusCode.CREATED, createdTaxClassResponseObject)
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
  @OasResponse(HttpStatusCode.CONFLICT, taxClassNameConflictResponseObject)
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
    taxServiceUnavailableResponseObject,
  )
  @Post()
  @UseGuard(StoreManagerOrAdminUserGuard)
  @StatusCode(HttpStatusCode.CREATED)
  public async createTaxClass(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedBody() taxClassCreation: TaxClassCreation,
  ): Promise<TaxClass> {
    const response: CreateManyTaxClassResponse = await callGrpcUnary(
      this.#taxClassServiceClient.createMany.bind(this.#taxClassServiceClient),
      { storeId, taxClasses: [{ name: taxClassCreation.name }] },
      TAX_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpTaxClass(response.taxClasses[0]);
  }

  @OasOperationId('deleteTaxClass')
  @OasSummary(
    'Delete a tax class of a store, as an admin or a manager of the store',
  )
  @OasTag(TAXES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(taxClassIdParameterObject)
  @OasResponse(HttpStatusCode.NO_CONTENT, deletedTaxClassResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, noBodyBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, taxClassNotFoundResponseObject)
  @OasResponse(HttpStatusCode.CONFLICT, taxClassDeletionConflictResponseObject)
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    taxServiceUnavailableResponseObject,
  )
  @Delete('/:taxClassId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  @StatusCode(HttpStatusCode.NO_CONTENT)
  public async deleteTaxClass(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: TAX_CLASS_ID_PARAMETER }) taxClassId: string,
  ): Promise<void> {
    await callGrpcUnary(
      this.#taxClassServiceClient.deleteMany.bind(this.#taxClassServiceClient),
      { ids: [taxClassId], storeId },
      TAX_GRPC_TIMEOUT_MILLISECONDS,
    );
  }

  @OasOperationId('searchTaxClasses')
  @OasSummary(
    'Search the tax classes of a store by name, one page at a time, as an admin or a manager of the store',
  )
  @OasTag(TAXES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(taxClassNameLikeParameterObject)
  @OasParameter(taxClassIdsParameterObject)
  @OasParameter(pageParameterObject)
  @OasParameter(pageSizeParameterObject)
  @OasResponse(HttpStatusCode.OK, taxClassPageResponseObject)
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
  public async searchTaxClasses(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedQuery() parameters: TaxNameSearchParameters,
  ): Promise<TaxClassPage> {
    const page: number = parameters.page ?? DEFAULT_PAGE;
    const pageSize: number = parameters.pageSize ?? DEFAULT_PAGE_SIZE;

    const response: FindManyTaxClassResponse = await callGrpcUnary(
      this.#taxClassServiceClient.findMany.bind(this.#taxClassServiceClient),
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
      items: response.taxClasses.map((taxClass: TaxClassMessage): TaxClass =>
        buildHttpTaxClass(taxClass),
      ),
      page,
      pageSize,
    };
  }

  @OasOperationId('updateTaxClass')
  @OasSummary(
    'Rename a tax class of a store, as an admin or a manager of the store',
  )
  @OasTag(TAXES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(taxClassIdParameterObject)
  @OasRequestBody(taxClassUpdateRequestBodyObject)
  @OasResponse(HttpStatusCode.OK, renamedTaxClassResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, taxClassNotFoundResponseObject)
  @OasResponse(HttpStatusCode.CONFLICT, taxClassNameConflictResponseObject)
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
    taxServiceUnavailableResponseObject,
  )
  @Patch('/:taxClassId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  public async updateTaxClass(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: TAX_CLASS_ID_PARAMETER }) taxClassId: string,
    @ValidatedBody() taxClassUpdate: TaxClassUpdate,
  ): Promise<TaxClass> {
    const response: UpdateTaxClassResponse = await callGrpcUnary(
      this.#taxClassServiceClient.update.bind(this.#taxClassServiceClient),
      { id: taxClassId, name: taxClassUpdate.name, storeId },
      TAX_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpTaxClass(response.taxClass);
  }
}
