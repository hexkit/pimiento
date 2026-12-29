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
  type TaxRequirement,
  type TaxRequirementCreation,
  type TaxRequirementPage,
  type TaxRequirementUpdate,
} from '@pimiento/backend-http';
import {
  type CreateManyTaxRequirementResponse,
  type TaxRequirement as TaxRequirementMessage,
  TaxRequirementServiceClient,
  type UpdateTaxRequirementResponse,
  type FindManyTaxRequirementResponse,
} from '@pimiento/backend-tax-grpc';
import { inject } from 'inversify';

import { readOneOrManyQueryValues } from '../../../../http/adapter/http/calculations/readOneOrManyQueryValues.js';
import {
  pageParameterObject,
  pageSizeParameterObject,
} from '../../../../http/adapter/open-api/data/paginationParameterObjects.js';
import {
  taxRequirementCreationRequestBodyObject,
  taxRequirementUpdateRequestBodyObject,
} from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import {
  authenticationRequiredResponseObject,
  internalServerErrorResponseObject,
  noBodyBadRequestResponseObject,
  storeManagementForbiddenResponseObject,
  storeResourceCreationNotFoundResponseObject,
  storeResourceSearchNotFoundResponseObject,
  taxContentTooLargeResponseObject,
  taxNameSearchBadRequestResponseObject,
  taxRequirementBadRequestResponseObject,
  taxRequirementDeletionConflictResponseObject,
  taxRequirementNotFoundResponseObject,
  taxServiceUnavailableResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { StoreManagerOrAdminUserGuard } from '../../../../stores/adapter/http/guards/StoreManagerOrAdminUserGuard.js';
import { storeIdParameterObject } from '../../../../stores/adapter/open-api/data/storeParameterObjects.js';
import { TAX_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/taxGrpcTimeoutMilliseconds.js';
import {
  taxRequirementIdParameterObject,
  taxRequirementIdsParameterObject,
  taxRequirementNameLikeParameterObject,
} from '../../open-api/data/taxParameterObjects.js';
import {
  createdTaxRequirementResponseObject,
  deletedTaxRequirementResponseObject,
  updatedTaxRequirementResponseObject,
  taxRequirementPageResponseObject,
} from '../../open-api/data/taxResponseObjects.js';
import { buildGrpcTaxRequirementStep } from '../calculations/buildGrpcTaxRequirementStep.js';
import { buildHttpTaxRequirement } from '../calculations/buildHttpTaxRequirement.js';
import { GRPC_TAX_REQUIREMENT_SCOPE_BY_HTTP_TAX_REQUIREMENT_SCOPE } from '../data/grpcTaxRequirementScopeByHttpTaxRequirementScope.js';
import { type TaxNameSearchParameters } from '../models/TaxNameSearchParameters.js';

const TAX_REQUIREMENT_ID_PARAMETER: string = 'taxRequirementId';
const TAXES_TAG: string = 'taxes';
const STORE_ID_PARAMETER: string = 'storeId';

@Controller('/v1/stores/:storeId/tax-requirements')
export class TaxRequirementHttpController {
  readonly #taxRequirementServiceClient: TaxRequirementServiceClient;

  constructor(
    @inject(TaxRequirementServiceClient)
    taxRequirementServiceClient: TaxRequirementServiceClient,
  ) {
    this.#taxRequirementServiceClient = taxRequirementServiceClient;
  }

  @OasOperationId('createTaxRequirement')
  @OasSummary(
    'Create a tax requirement of a store, as an admin or a manager of the store',
  )
  @OasTag(TAXES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasRequestBody(taxRequirementCreationRequestBodyObject)
  @OasResponse(HttpStatusCode.CREATED, createdTaxRequirementResponseObject)
  @OasResponse(
    HttpStatusCode.BAD_REQUEST,
    taxRequirementBadRequestResponseObject,
  )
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
  public async createTaxRequirement(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedBody() taxRequirementCreation: TaxRequirementCreation,
  ): Promise<TaxRequirement> {
    const response: CreateManyTaxRequirementResponse = await callGrpcUnary(
      this.#taxRequirementServiceClient.createMany.bind(
        this.#taxRequirementServiceClient,
      ),
      {
        storeId,
        taxRequirements: [
          {
            name: taxRequirementCreation.name,
            scope:
              GRPC_TAX_REQUIREMENT_SCOPE_BY_HTTP_TAX_REQUIREMENT_SCOPE[
                taxRequirementCreation.scope
              ],
            steps: (taxRequirementCreation.steps ?? []).map(
              buildGrpcTaxRequirementStep,
            ),
          },
        ],
      },
      TAX_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpTaxRequirement(response.taxRequirements[0]);
  }

  @OasOperationId('deleteTaxRequirement')
  @OasSummary(
    'Delete a tax requirement of a store, as an admin or a manager of the store',
  )
  @OasTag(TAXES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(taxRequirementIdParameterObject)
  @OasResponse(HttpStatusCode.NO_CONTENT, deletedTaxRequirementResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, noBodyBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, taxRequirementNotFoundResponseObject)
  @OasResponse(
    HttpStatusCode.CONFLICT,
    taxRequirementDeletionConflictResponseObject,
  )
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    taxServiceUnavailableResponseObject,
  )
  @Delete('/:taxRequirementId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  @StatusCode(HttpStatusCode.NO_CONTENT)
  public async deleteTaxRequirement(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: TAX_REQUIREMENT_ID_PARAMETER }) taxRequirementId: string,
  ): Promise<void> {
    await callGrpcUnary(
      this.#taxRequirementServiceClient.deleteMany.bind(
        this.#taxRequirementServiceClient,
      ),
      { ids: [taxRequirementId], storeId },
      TAX_GRPC_TIMEOUT_MILLISECONDS,
    );
  }

  @OasOperationId('searchTaxRequirements')
  @OasSummary(
    'Search the tax requirements of a store by name, one page at a time, as an admin or a manager of the store',
  )
  @OasTag(TAXES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(taxRequirementNameLikeParameterObject)
  @OasParameter(taxRequirementIdsParameterObject)
  @OasParameter(pageParameterObject)
  @OasParameter(pageSizeParameterObject)
  @OasResponse(HttpStatusCode.OK, taxRequirementPageResponseObject)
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
  public async searchTaxRequirements(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedQuery() parameters: TaxNameSearchParameters,
  ): Promise<TaxRequirementPage> {
    const page: number = parameters.page ?? DEFAULT_PAGE;
    const pageSize: number = parameters.pageSize ?? DEFAULT_PAGE_SIZE;

    const response: FindManyTaxRequirementResponse = await callGrpcUnary(
      this.#taxRequirementServiceClient.findMany.bind(
        this.#taxRequirementServiceClient,
      ),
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
      items: response.taxRequirements.map(
        (taxRequirement: TaxRequirementMessage): TaxRequirement =>
          buildHttpTaxRequirement(taxRequirement),
      ),
      page,
      pageSize,
    };
  }

  @OasOperationId('updateTaxRequirement')
  @OasSummary(
    'Change a tax requirement of a store, as an admin or a manager of the store',
  )
  @OasTag(TAXES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(taxRequirementIdParameterObject)
  @OasRequestBody(taxRequirementUpdateRequestBodyObject)
  @OasResponse(HttpStatusCode.OK, updatedTaxRequirementResponseObject)
  @OasResponse(
    HttpStatusCode.BAD_REQUEST,
    taxRequirementBadRequestResponseObject,
  )
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, taxRequirementNotFoundResponseObject)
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
  @Patch('/:taxRequirementId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  public async updateTaxRequirement(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: TAX_REQUIREMENT_ID_PARAMETER }) taxRequirementId: string,
    @ValidatedBody() taxRequirementUpdate: TaxRequirementUpdate,
  ): Promise<TaxRequirement> {
    const response: UpdateTaxRequirementResponse = await callGrpcUnary(
      this.#taxRequirementServiceClient.update.bind(
        this.#taxRequirementServiceClient,
      ),
      {
        id: taxRequirementId,
        name: taxRequirementUpdate.name,
        steps:
          taxRequirementUpdate.steps === undefined
            ? undefined
            : {
                values: taxRequirementUpdate.steps.map(
                  buildGrpcTaxRequirementStep,
                ),
              },
        storeId,
      },
      TAX_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpTaxRequirement(response.taxRequirement);
  }
}
