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
  type TaxRule,
  type TaxRuleCreation,
  type TaxRulePage,
  type TaxRuleUpdate,
} from '@pimiento/backend-http';
import {
  type CreateManyTaxRuleResponse,
  type TaxRule as TaxRuleMessage,
  TaxRuleServiceClient,
  TaxServiceClient,
  type UpdateTaxRuleResponse,
  type FindManyTaxRuleResponse,
} from '@pimiento/backend-tax-grpc';
import { inject } from 'inversify';

import { readOneOrManyQueryValues } from '../../../../http/adapter/http/calculations/readOneOrManyQueryValues.js';
import {
  pageParameterObject,
  pageSizeParameterObject,
} from '../../../../http/adapter/open-api/data/paginationParameterObjects.js';
import {
  taxRuleCreationRequestBodyObject,
  taxRuleUpdateRequestBodyObject,
} from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import {
  authenticationRequiredResponseObject,
  internalServerErrorResponseObject,
  noBodyBadRequestResponseObject,
  storeManagementForbiddenResponseObject,
  taxNotFoundResponseObject,
  taxContentTooLargeResponseObject,
  taxRuleSearchBadRequestResponseObject,
  taxRuleBadRequestResponseObject,
  taxRuleCreationNotFoundResponseObject,
  taxRuleNotFoundResponseObject,
  taxRuleRankConflictResponseObject,
  taxRuleUpdateNotFoundResponseObject,
  taxServiceUnavailableResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { StoreManagerOrAdminUserGuard } from '../../../../stores/adapter/http/guards/StoreManagerOrAdminUserGuard.js';
import { storeIdParameterObject } from '../../../../stores/adapter/open-api/data/storeParameterObjects.js';
import { findTaxOrThrow } from '../../grpc/calculations/findTaxOrThrow.js';
import { TAX_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/taxGrpcTimeoutMilliseconds.js';
import {
  taxIdParameterObject,
  taxRuleIdParameterObject,
  taxRuleIdsParameterObject,
} from '../../open-api/data/taxParameterObjects.js';
import {
  createdTaxRuleResponseObject,
  deletedTaxRuleResponseObject,
  updatedTaxRuleResponseObject,
  taxRulePageResponseObject,
} from '../../open-api/data/taxResponseObjects.js';
import { buildGrpcCreateTaxRule } from '../calculations/buildGrpcCreateTaxRule.js';
import { buildGrpcUpdateTaxRuleRequest } from '../calculations/buildGrpcUpdateTaxRuleRequest.js';
import { buildHttpTaxRule } from '../calculations/buildHttpTaxRule.js';
import { type TaxRuleSearchParameters } from '../models/TaxRuleSearchParameters.js';

const TAX_ID_PARAMETER: string = 'taxId';
const TAX_RULE_ID_PARAMETER: string = 'taxRuleId';
const TAXES_TAG: string = 'taxes';
const STORE_ID_PARAMETER: string = 'storeId';

@Controller('/v1/stores/:storeId/taxes/:taxId/tax-rules')
export class TaxRuleHttpController {
  readonly #taxRuleServiceClient: TaxRuleServiceClient;
  readonly #taxServiceClient: TaxServiceClient;

  constructor(
    @inject(TaxRuleServiceClient)
    taxRuleServiceClient: TaxRuleServiceClient,
    @inject(TaxServiceClient)
    taxServiceClient: TaxServiceClient,
  ) {
    this.#taxRuleServiceClient = taxRuleServiceClient;
    this.#taxServiceClient = taxServiceClient;
  }

  @OasOperationId('createTaxRule')
  @OasSummary(
    'Create a tax rule of a tax, as an admin or a manager of the store',
  )
  @OasTag(TAXES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(taxIdParameterObject)
  @OasRequestBody(taxRuleCreationRequestBodyObject)
  @OasResponse(HttpStatusCode.CREATED, createdTaxRuleResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, taxRuleBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, taxRuleCreationNotFoundResponseObject)
  @OasResponse(HttpStatusCode.CONFLICT, taxRuleRankConflictResponseObject)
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
  public async createTaxRule(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: TAX_ID_PARAMETER }) taxId: string,
    @ValidatedBody() taxRuleCreation: TaxRuleCreation,
  ): Promise<TaxRule> {
    const response: CreateManyTaxRuleResponse = await callGrpcUnary(
      this.#taxRuleServiceClient.createMany.bind(this.#taxRuleServiceClient),
      { storeId, taxRules: [buildGrpcCreateTaxRule(taxId, taxRuleCreation)] },
      TAX_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpTaxRule(response.taxRules[0]);
  }

  @OasOperationId('deleteTaxRule')
  @OasSummary(
    'Delete a tax rule of a tax, as an admin or a manager of the store',
  )
  @OasTag(TAXES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(taxIdParameterObject)
  @OasParameter(taxRuleIdParameterObject)
  @OasResponse(HttpStatusCode.NO_CONTENT, deletedTaxRuleResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, noBodyBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, taxRuleNotFoundResponseObject)
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    taxServiceUnavailableResponseObject,
  )
  @Delete('/:taxRuleId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  @StatusCode(HttpStatusCode.NO_CONTENT)
  public async deleteTaxRule(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: TAX_ID_PARAMETER }) taxId: string,
    @Params({ name: TAX_RULE_ID_PARAMETER }) taxRuleId: string,
  ): Promise<void> {
    await callGrpcUnary(
      this.#taxRuleServiceClient.deleteMany.bind(this.#taxRuleServiceClient),
      { ids: [taxRuleId], storeId, taxId },
      TAX_GRPC_TIMEOUT_MILLISECONDS,
    );
  }

  @OasOperationId('searchTaxRules')
  @OasSummary(
    'Read the tax rules of a tax by rank, one page at a time, as an admin or a manager of the store',
  )
  @OasTag(TAXES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(taxIdParameterObject)
  @OasParameter(taxRuleIdsParameterObject)
  @OasParameter(pageParameterObject)
  @OasParameter(pageSizeParameterObject)
  @OasResponse(HttpStatusCode.OK, taxRulePageResponseObject)
  @OasResponse(
    HttpStatusCode.BAD_REQUEST,
    taxRuleSearchBadRequestResponseObject,
  )
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, taxNotFoundResponseObject)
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
  public async searchTaxRules(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: TAX_ID_PARAMETER }) taxId: string,
    @ValidatedQuery() parameters: TaxRuleSearchParameters,
  ): Promise<TaxRulePage> {
    const page: number = parameters.page ?? DEFAULT_PAGE;
    const pageSize: number = parameters.pageSize ?? DEFAULT_PAGE_SIZE;

    const response: FindManyTaxRuleResponse = await callGrpcUnary(
      this.#taxRuleServiceClient.findMany.bind(this.#taxRuleServiceClient),
      {
        filters: {
          ids: readOneOrManyQueryValues(parameters.ids),
          storeIds: [storeId],
          taxIds: [taxId],
        },
        pagination: { page, pageSize },
      },
      TAX_GRPC_TIMEOUT_MILLISECONDS,
    );

    if (response.taxRules.length === 0) {
      await findTaxOrThrow(this.#taxServiceClient, storeId, taxId);
    }

    return {
      items: response.taxRules.map((taxRule: TaxRuleMessage): TaxRule =>
        buildHttpTaxRule(taxRule),
      ),
      page,
      pageSize,
    };
  }

  @OasOperationId('updateTaxRule')
  @OasSummary(
    'Change a tax rule of a tax, as an admin or a manager of the store',
  )
  @OasTag(TAXES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(storeIdParameterObject)
  @OasParameter(taxIdParameterObject)
  @OasParameter(taxRuleIdParameterObject)
  @OasRequestBody(taxRuleUpdateRequestBodyObject)
  @OasResponse(HttpStatusCode.OK, updatedTaxRuleResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, taxRuleBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, storeManagementForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, taxRuleUpdateNotFoundResponseObject)
  @OasResponse(HttpStatusCode.CONFLICT, taxRuleRankConflictResponseObject)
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
  @Patch('/:taxRuleId')
  @UseGuard(StoreManagerOrAdminUserGuard)
  public async updateTaxRule(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @Params({ name: TAX_ID_PARAMETER }) taxId: string,
    @Params({ name: TAX_RULE_ID_PARAMETER }) taxRuleId: string,
    @ValidatedBody() taxRuleUpdate: TaxRuleUpdate,
  ): Promise<TaxRule> {
    const response: UpdateTaxRuleResponse = await callGrpcUnary(
      this.#taxRuleServiceClient.update.bind(this.#taxRuleServiceClient),
      buildGrpcUpdateTaxRuleRequest(
        { id: taxRuleId, storeId, taxId },
        taxRuleUpdate,
      ),
      TAX_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpTaxRule(response.taxRule);
  }
}
