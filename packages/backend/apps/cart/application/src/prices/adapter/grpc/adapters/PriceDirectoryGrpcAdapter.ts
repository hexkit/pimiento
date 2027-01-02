import 'reflect-metadata';

import { callGrpcUnary, type GrpcUnaryMethod } from '@pimiento/backend-grpc';
import {
  type Currency as CurrencyMessage,
  type CurrencyFindQuery,
  CurrencyServiceClient,
  type FindManyCurrencyResponse,
  type FindManyPriceRegionCountryResponse,
  type FindManyPriceRegionResponse,
  type FindManyPriceResponse,
  type Price as PriceMessage,
  type PriceFindQuery,
  type PriceRegion as PriceRegionMessage,
  type PriceRegionCountry as PriceRegionCountryMessage,
  type PriceRegionCountryFindQuery,
  PriceRegionCountryServiceClient,
  type PriceRegionFindQuery,
  PriceRegionServiceClient,
  PriceServiceClient,
} from '@pimiento/backend-price-currency-grpc';
import { inject, injectable } from 'inversify';

import { findInBatches } from '../../../../batches/application/calculations/findInBatches.js';
import { calculateRemainingMilliseconds } from '../../../../deadlines/application/calculations/calculateRemainingMilliseconds.js';
import { PriceServiceUnavailableError } from '../../../application/models/PriceServiceUnavailableError.js';
import { type PriceDirectoryOutputPort } from '../../../application/ports/PriceDirectoryOutputPort.js';
import { type Currency } from '../../../domain/models/Currency.js';
import { type Price } from '../../../domain/models/Price.js';
import { type PriceRegion } from '../../../domain/models/PriceRegion.js';
import { type PriceRegionCountry } from '../../../domain/models/PriceRegionCountry.js';

/**
 * A price set has at most 50 prices of about 120 bytes, so an answer stays
 * below the 4 MiB that a gRPC client receives.
 */
const PRICE_SETS_PER_CALL: number = 500;

@injectable()
export class PriceDirectoryGrpcAdapter implements PriceDirectoryOutputPort {
  readonly #currencyServiceClient: CurrencyServiceClient;
  readonly #priceRegionCountryServiceClient: PriceRegionCountryServiceClient;
  readonly #priceRegionServiceClient: PriceRegionServiceClient;
  readonly #priceServiceClient: PriceServiceClient;

  constructor(
    @inject(CurrencyServiceClient)
    currencyServiceClient: CurrencyServiceClient,
    @inject(PriceRegionCountryServiceClient)
    priceRegionCountryServiceClient: PriceRegionCountryServiceClient,
    @inject(PriceRegionServiceClient)
    priceRegionServiceClient: PriceRegionServiceClient,
    @inject(PriceServiceClient)
    priceServiceClient: PriceServiceClient,
  ) {
    this.#currencyServiceClient = currencyServiceClient;
    this.#priceRegionCountryServiceClient = priceRegionCountryServiceClient;
    this.#priceRegionServiceClient = priceRegionServiceClient;
    this.#priceServiceClient = priceServiceClient;
  }

  public async findCurrencies(
    codes: readonly string[],
    deadline: Date,
  ): Promise<Currency[]> {
    if (codes.length === 0) {
      return [];
    }

    const { currencies }: FindManyCurrencyResponse = await this.#call<
      CurrencyFindQuery,
      FindManyCurrencyResponse
    >(
      this.#currencyServiceClient.findMany.bind(this.#currencyServiceClient),
      { filters: { codes: [...codes] } },
      deadline,
    );

    return currencies.map((currency: CurrencyMessage): Currency => ({
      code: currency.code,
      decimalDigits: currency.decimalDigits,
    }));
  }

  public async findPriceRegionCountries(
    countryCodes: readonly string[],
    storeIds: readonly string[],
    deadline: Date,
  ): Promise<PriceRegionCountry[]> {
    if (countryCodes.length === 0 || storeIds.length === 0) {
      return [];
    }

    const { priceRegionCountries }: FindManyPriceRegionCountryResponse =
      await this.#call<
        PriceRegionCountryFindQuery,
        FindManyPriceRegionCountryResponse
      >(
        this.#priceRegionCountryServiceClient.findMany.bind(
          this.#priceRegionCountryServiceClient,
        ),
        {
          filters: {
            countryCodes: [...countryCodes],
            regionIds: [],
            storeIds: [...storeIds],
          },
        },
        deadline,
      );

    return priceRegionCountries.map(
      (priceRegionCountry: PriceRegionCountryMessage): PriceRegionCountry => ({
        countryCode: priceRegionCountry.countryCode,
        regionId: priceRegionCountry.regionId,
      }),
    );
  }

  public async findPriceRegions(
    ids: readonly string[],
    deadline: Date,
  ): Promise<PriceRegion[]> {
    if (ids.length === 0) {
      return [];
    }

    const { priceRegions }: FindManyPriceRegionResponse = await this.#call<
      PriceRegionFindQuery,
      FindManyPriceRegionResponse
    >(
      this.#priceRegionServiceClient.findMany.bind(
        this.#priceRegionServiceClient,
      ),
      { filters: { ids: [...ids], storeIds: [] } },
      deadline,
    );

    return priceRegions.map((priceRegion: PriceRegionMessage): PriceRegion => ({
      currencyCode: priceRegion.currencyCode,
      id: priceRegion.id,
      pricesIncludeTax: priceRegion.pricesIncludeTax,
      storeId: priceRegion.storeId,
    }));
  }

  public async findPrices(
    priceSetIds: readonly string[],
    deadline: Date,
  ): Promise<Price[]> {
    return findInBatches(
      priceSetIds,
      PRICE_SETS_PER_CALL,
      async (batchIds: string[]): Promise<Price[]> => {
        const { prices }: FindManyPriceResponse = await this.#call<
          PriceFindQuery,
          FindManyPriceResponse
        >(
          this.#priceServiceClient.findMany.bind(this.#priceServiceClient),
          { filters: { priceSetIds: batchIds } },
          deadline,
        );

        return prices.map((price: PriceMessage): Price => ({
          currencyCode: price.currencyCode,
          decimals: price.decimals,
          priceSetId: price.priceSetId,
          value: price.value,
        }));
      },
    );
  }

  async #call<TRequest, TResponse>(
    method: GrpcUnaryMethod<TRequest, TResponse>,
    request: TRequest,
    deadline: Date,
  ): Promise<TResponse> {
    try {
      return await callGrpcUnary(
        method,
        request,
        calculateRemainingMilliseconds(deadline),
      );
    } catch (error: unknown) {
      throw new PriceServiceUnavailableError(error);
    }
  }
}
