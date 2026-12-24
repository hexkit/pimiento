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
import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type Currency,
  type CurrencyCreation,
  type CurrencyList,
  type CurrencyUpdate,
} from '@pimiento/backend-http';
import {
  type CreateManyCurrencyResponse,
  CurrencyServiceClient,
  type FindManyCurrencyResponse,
  type FindOneCurrencyResponse,
  type UpdateCurrencyResponse,
} from '@pimiento/backend-price-currency-grpc';
import { inject } from 'inversify';

import { readOneOrManyQueryValues } from '../../../../http/adapter/http/calculations/readOneOrManyQueryValues.js';
import {
  currencyCreationRequestBodyObject,
  currencyUpdateRequestBodyObject,
} from '../../../../http/adapter/open-api/data/requestBodyObjects.js';
import {
  anyStoreManagementForbiddenResponseObject,
  authenticationRequiredResponseObject,
  badRequestResponseObject,
  contentTooLargeResponseObject,
  currencyCreationConflictResponseObject,
  currencyDeletionConflictResponseObject,
  currencyNotFoundResponseObject,
  currencySearchBadRequestResponseObject,
  currencyServiceUnavailableResponseObject,
  currencyUpdateConflictResponseObject,
  internalServerErrorResponseObject,
  noBodyBadRequestResponseObject,
  roleForbiddenResponseObject,
  unsupportedMediaTypeResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { AnyStoreManagerOrAdminUserGuard } from '../../../../stores/adapter/http/guards/AnyStoreManagerOrAdminUserGuard.js';
import { AdminUserGuard } from '../../../../users/adapter/http/guards/AdminUserGuard.js';
import { PRICE_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/priceGrpcTimeoutMilliseconds.js';
import {
  currencyCodeParameterObject,
  currencyCodesParameterObject,
} from '../../open-api/data/currencyParameterObjects.js';
import {
  createdCurrencyResponseObject,
  currencyListResponseObject,
  deletedCurrencyResponseObject,
  updatedCurrencyResponseObject,
} from '../../open-api/data/currencyResponseObjects.js';
import { buildHttpCurrency } from '../calculations/buildHttpCurrency.js';
import { type CurrencySearchParameters } from '../models/CurrencySearchParameters.js';

const CURRENCIES_TAG: string = 'currencies';
const CURRENCY_CODE_PARAMETER: string = 'currencyCode';

@Controller('/v1/currencies')
export class CurrencyHttpController {
  readonly #currencyServiceClient: CurrencyServiceClient;

  constructor(
    @inject(CurrencyServiceClient)
    currencyServiceClient: CurrencyServiceClient,
  ) {
    this.#currencyServiceClient = currencyServiceClient;
  }

  @OasOperationId('createCurrency')
  @OasSummary('Create a currency, as an admin')
  @OasTag(CURRENCIES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasRequestBody(currencyCreationRequestBodyObject)
  @OasResponse(HttpStatusCode.CREATED, createdCurrencyResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, roleForbiddenResponseObject)
  @OasResponse(HttpStatusCode.CONFLICT, currencyCreationConflictResponseObject)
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
    currencyServiceUnavailableResponseObject,
  )
  @Post()
  @UseGuard(AdminUserGuard)
  @StatusCode(HttpStatusCode.CREATED)
  public async createCurrency(
    @ValidatedBody() currencyCreation: CurrencyCreation,
  ): Promise<Currency> {
    const response: CreateManyCurrencyResponse = await callGrpcUnary(
      this.#currencyServiceClient.createMany.bind(this.#currencyServiceClient),
      {
        currencies: [
          {
            code: currencyCreation.code,
            decimalDigits: currencyCreation.decimalDigits,
            name: currencyCreation.name,
            nativeSymbol: currencyCreation.nativeSymbol,
            symbol: currencyCreation.symbol,
          },
        ],
      },
      PRICE_GRPC_TIMEOUT_MILLISECONDS,
    );

    return buildHttpCurrency(response.currencies[0]);
  }

  @OasOperationId('deleteCurrency')
  @OasSummary('Delete a currency that no price has, as an admin')
  @OasTag(CURRENCIES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(currencyCodeParameterObject)
  @OasResponse(HttpStatusCode.NO_CONTENT, deletedCurrencyResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, noBodyBadRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, roleForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, currencyNotFoundResponseObject)
  @OasResponse(HttpStatusCode.CONFLICT, currencyDeletionConflictResponseObject)
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    currencyServiceUnavailableResponseObject,
  )
  @Delete('/:currencyCode')
  @UseGuard(AdminUserGuard)
  @StatusCode(HttpStatusCode.NO_CONTENT)
  public async deleteCurrency(
    @Params({ name: CURRENCY_CODE_PARAMETER }) currencyCode: string,
  ): Promise<void> {
    const response: FindOneCurrencyResponse = await callGrpcUnary(
      this.#currencyServiceClient.findOne.bind(this.#currencyServiceClient),
      { filters: { codes: [currencyCode] } },
      PRICE_GRPC_TIMEOUT_MILLISECONDS,
    );

    if (response.currency === undefined) {
      throw new ProblemError('currency-not-found');
    }

    await callGrpcUnary(
      this.#currencyServiceClient.delete.bind(this.#currencyServiceClient),
      { id: response.currency.id },
      PRICE_GRPC_TIMEOUT_MILLISECONDS,
    );
  }

  @OasOperationId('listCurrencies')
  @OasSummary('List the currencies, as an admin or a manager of any store')
  @OasTag(CURRENCIES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(currencyCodesParameterObject)
  @OasResponse(HttpStatusCode.OK, currencyListResponseObject)
  @OasResponse(
    HttpStatusCode.BAD_REQUEST,
    currencySearchBadRequestResponseObject,
  )
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(
    HttpStatusCode.FORBIDDEN,
    anyStoreManagementForbiddenResponseObject,
  )
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    currencyServiceUnavailableResponseObject,
  )
  @Get()
  @UseGuard(AnyStoreManagerOrAdminUserGuard)
  public async listCurrencies(
    @ValidatedQuery() parameters: CurrencySearchParameters,
  ): Promise<CurrencyList> {
    const response: FindManyCurrencyResponse = await callGrpcUnary(
      this.#currencyServiceClient.findMany.bind(this.#currencyServiceClient),
      { filters: { codes: readOneOrManyQueryValues(parameters.codes) } },
      PRICE_GRPC_TIMEOUT_MILLISECONDS,
    );

    return {
      currencies: response.currencies.map(buildHttpCurrency),
    };
  }

  @OasOperationId('updateCurrency')
  @OasSummary('Update a currency, except its code, as an admin')
  @OasTag(CURRENCIES_TAG)
  @OasSecurity({
    bearerAuth: [],
  })
  @OasParameter(currencyCodeParameterObject)
  @OasRequestBody(currencyUpdateRequestBodyObject)
  @OasResponse(HttpStatusCode.OK, updatedCurrencyResponseObject)
  @OasResponse(HttpStatusCode.BAD_REQUEST, badRequestResponseObject)
  @OasResponse(
    HttpStatusCode.UNAUTHORIZED,
    authenticationRequiredResponseObject,
  )
  @OasResponse(HttpStatusCode.FORBIDDEN, roleForbiddenResponseObject)
  @OasResponse(HttpStatusCode.NOT_FOUND, currencyNotFoundResponseObject)
  @OasResponse(HttpStatusCode.CONFLICT, currencyUpdateConflictResponseObject)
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
    currencyServiceUnavailableResponseObject,
  )
  @Patch('/:currencyCode')
  @UseGuard(AdminUserGuard)
  public async updateCurrency(
    @Params({ name: CURRENCY_CODE_PARAMETER }) currencyCode: string,
    @ValidatedBody() currencyUpdate: CurrencyUpdate,
  ): Promise<Currency> {
    const response: UpdateCurrencyResponse = await callGrpcUnary(
      this.#currencyServiceClient.update.bind(this.#currencyServiceClient),
      {
        code: currencyCode,
        decimalDigits: currencyUpdate.decimalDigits,
        name: currencyUpdate.name,
        nativeSymbol: currencyUpdate.nativeSymbol,
        symbol: currencyUpdate.symbol,
      },
      PRICE_GRPC_TIMEOUT_MILLISECONDS,
    );

    if (response.currency === undefined) {
      throw new ProblemError('currency-not-found');
    }

    return buildHttpCurrency(response.currency);
  }
}
