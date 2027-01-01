import 'reflect-metadata';

import {
  Controller,
  Get,
  HttpStatusCode,
  Params,
} from '@inversifyjs/http-core';
import {
  OasOperationId,
  OasParameter,
  OasResponse,
  OasSummary,
  OasTag,
} from '@inversifyjs/http-open-api';
import { ValidatedQuery } from '@inversifyjs/open-api-validation';
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from '@pimiento/backend-common';
import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type StoreCountry,
  type StoreCountryPage,
} from '@pimiento/backend-http';
import {
  type Currency,
  CurrencyServiceClient,
  type FindManyCurrencyResponse,
  type FindManyPriceRegionCountryResponse,
  type FindManyPriceRegionResponse,
  type PriceRegion,
  type PriceRegionCountry,
  PriceRegionCountryServiceClient,
  PriceRegionServiceClient,
} from '@pimiento/backend-price-currency-grpc';
import { StoreServiceClient } from '@pimiento/backend-store-store-grpc';
import { inject } from 'inversify';

import { readOneOrManyQueryValues } from '../../../../http/adapter/http/calculations/readOneOrManyQueryValues.js';
import {
  pageParameterObject,
  pageSizeParameterObject,
} from '../../../../http/adapter/open-api/data/paginationParameterObjects.js';
import {
  internalServerErrorResponseObject,
  storeCountryListBadRequestResponseObject,
  storeCountryListServiceUnavailableResponseObject,
  storeNotFoundResponseObject,
} from '../../../../problems/adapter/open-api/data/problemResponseObjects.js';
import { findStoreOrThrow } from '../../../../stores/adapter/grpc/calculations/findStoreOrThrow.js';
import { storeIdParameterObject } from '../../../../stores/adapter/open-api/data/storeParameterObjects.js';
import { PRICE_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/priceGrpcTimeoutMilliseconds.js';
import { storeCountryCodesParameterObject } from '../../open-api/data/storeCountryParameterObjects.js';
import { storeCountryPageResponseObject } from '../../open-api/data/storeCountryResponseObjects.js';
import { buildHttpCurrency } from '../calculations/buildHttpCurrency.js';
import { type StoreCountrySearchParameters } from '../models/StoreCountrySearchParameters.js';

const STORE_ID_PARAMETER: string = 'storeId';
const STORES_TAG: string = 'stores';

@Controller('/v1/stores/:storeId/countries')
export class StoreCountryHttpController {
  readonly #currencyServiceClient: CurrencyServiceClient;
  readonly #priceRegionCountryServiceClient: PriceRegionCountryServiceClient;
  readonly #priceRegionServiceClient: PriceRegionServiceClient;
  readonly #storeServiceClient: StoreServiceClient;

  constructor(
    @inject(CurrencyServiceClient)
    currencyServiceClient: CurrencyServiceClient,
    @inject(PriceRegionCountryServiceClient)
    priceRegionCountryServiceClient: PriceRegionCountryServiceClient,
    @inject(PriceRegionServiceClient)
    priceRegionServiceClient: PriceRegionServiceClient,
    @inject(StoreServiceClient) storeServiceClient: StoreServiceClient,
  ) {
    this.#currencyServiceClient = currencyServiceClient;
    this.#priceRegionCountryServiceClient = priceRegionCountryServiceClient;
    this.#priceRegionServiceClient = priceRegionServiceClient;
    this.#storeServiceClient = storeServiceClient;
  }

  @OasOperationId('listStoreCountries')
  @OasSummary(
    'List the countries that a store serves with the currency of each, one page at a time, as anyone',
  )
  @OasTag(STORES_TAG)
  @OasParameter(storeIdParameterObject)
  @OasParameter(storeCountryCodesParameterObject)
  @OasParameter(pageParameterObject)
  @OasParameter(pageSizeParameterObject)
  @OasResponse(HttpStatusCode.OK, storeCountryPageResponseObject)
  @OasResponse(
    HttpStatusCode.BAD_REQUEST,
    storeCountryListBadRequestResponseObject,
  )
  @OasResponse(HttpStatusCode.NOT_FOUND, storeNotFoundResponseObject)
  @OasResponse(
    HttpStatusCode.INTERNAL_SERVER_ERROR,
    internalServerErrorResponseObject,
  )
  @OasResponse(
    HttpStatusCode.SERVICE_UNAVAILABLE,
    storeCountryListServiceUnavailableResponseObject,
  )
  @Get()
  public async listStoreCountries(
    @Params({ name: STORE_ID_PARAMETER }) storeId: string,
    @ValidatedQuery() parameters: StoreCountrySearchParameters,
  ): Promise<StoreCountryPage> {
    const page: number = parameters.page ?? DEFAULT_PAGE;
    const pageSize: number = parameters.pageSize ?? DEFAULT_PAGE_SIZE;

    const { priceRegionCountries }: FindManyPriceRegionCountryResponse =
      await callGrpcUnary(
        this.#priceRegionCountryServiceClient.findMany.bind(
          this.#priceRegionCountryServiceClient,
        ),
        {
          filters: {
            countryCodes: readOneOrManyQueryValues(parameters.countryCodes),
            regionIds: [],
            storeIds: [storeId],
          },
          pagination: { page, pageSize },
        },
        PRICE_GRPC_TIMEOUT_MILLISECONDS,
      );

    if (priceRegionCountries.length === 0) {
      await findStoreOrThrow(this.#storeServiceClient, storeId);

      return { hasNextPage: false, items: [], page, pageSize };
    }

    return {
      hasNextPage: priceRegionCountries.length === pageSize,
      items: await this.#buildStoreCountries(priceRegionCountries),
      page,
      pageSize,
    };
  }

  async #buildStoreCountries(
    priceRegionCountries: readonly PriceRegionCountry[],
  ): Promise<StoreCountry[]> {
    const currencyByPriceRegionId: Map<string, Currency> =
      await this.#findCurrencyByPriceRegionId(priceRegionCountries);

    return priceRegionCountries.flatMap(
      ({ countryCode, regionId }: PriceRegionCountry): StoreCountry[] => {
        const currency: Currency | undefined =
          currencyByPriceRegionId.get(regionId);

        return currency === undefined
          ? []
          : [{ countryCode, currency: buildHttpCurrency(currency) }];
      },
    );
  }

  async #findCurrencyByPriceRegionId(
    priceRegionCountries: readonly PriceRegionCountry[],
  ): Promise<Map<string, Currency>> {
    const priceRegionIds: Set<string> = new Set(
      priceRegionCountries.map(
        ({ regionId }: PriceRegionCountry): string => regionId,
      ),
    );

    const { priceRegions }: FindManyPriceRegionResponse = await callGrpcUnary(
      this.#priceRegionServiceClient.findMany.bind(
        this.#priceRegionServiceClient,
      ),
      { filters: { ids: [...priceRegionIds], storeIds: [] } },
      PRICE_GRPC_TIMEOUT_MILLISECONDS,
    );

    if (priceRegions.length === 0) {
      return new Map();
    }

    const currencyCodes: Set<string> = new Set(
      priceRegions.map(({ currencyCode }: PriceRegion): string => currencyCode),
    );

    const { currencies }: FindManyCurrencyResponse = await callGrpcUnary(
      this.#currencyServiceClient.findMany.bind(this.#currencyServiceClient),
      { filters: { codes: [...currencyCodes] } },
      PRICE_GRPC_TIMEOUT_MILLISECONDS,
    );

    const currencyByCode: Map<string, Currency> = new Map(
      currencies.map((currency: Currency) => [currency.code, currency]),
    );

    return new Map(
      priceRegions.flatMap(
        ({ currencyCode, id }: PriceRegion): [string, Currency][] => {
          const currency: Currency | undefined =
            currencyByCode.get(currencyCode);

          return currency === undefined ? [] : [[id, currency]];
        },
      ),
    );
  }
}
