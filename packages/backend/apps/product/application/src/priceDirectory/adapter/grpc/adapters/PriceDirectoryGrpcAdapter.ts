import 'reflect-metadata';

import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type FindManyPriceResponse,
  type Price as PriceMessage,
  type PriceFindQuery,
  PriceServiceClient,
} from '@pimiento/backend-price-currency-grpc';
import { inject, injectable } from 'inversify';

import { PriceServiceUnavailableError } from '../../../../priceSets/application/models/PriceServiceUnavailableError.js';
import { type Price } from '../../../application/models/Price.js';
import { type PriceDirectoryOutputPort } from '../../../application/ports/PriceDirectoryOutputPort.js';

const FIND_DEADLINE_MILLISECONDS: number = 5000;

/**
 * A price set has at most 50 prices of about 120 bytes, so an answer stays
 * below the 4 MiB that a gRPC client receives.
 */
const PRICE_SETS_PER_CALL: number = 500;

@injectable()
export class PriceDirectoryGrpcAdapter implements PriceDirectoryOutputPort {
  readonly #priceServiceClient: PriceServiceClient;

  constructor(
    @inject(PriceServiceClient)
    priceServiceClient: PriceServiceClient,
  ) {
    this.#priceServiceClient = priceServiceClient;
  }

  public async findByPriceSets(
    priceSetIds: readonly string[],
  ): Promise<Price[]> {
    const prices: Price[] = [];

    for (
      let start: number = 0;
      start < priceSetIds.length;
      start += PRICE_SETS_PER_CALL
    ) {
      prices.push(
        ...(await this.#findByPriceSetBatch(
          priceSetIds.slice(start, start + PRICE_SETS_PER_CALL),
        )),
      );
    }

    return prices;
  }

  async #findByPriceSetBatch(priceSetIds: string[]): Promise<Price[]> {
    let response: FindManyPriceResponse;

    try {
      response = await callGrpcUnary<PriceFindQuery, FindManyPriceResponse>(
        this.#priceServiceClient.findMany.bind(this.#priceServiceClient),
        { filters: { priceSetIds } },
        FIND_DEADLINE_MILLISECONDS,
      );
    } catch (error: unknown) {
      throw new PriceServiceUnavailableError(error);
    }

    return response.prices.map((price: PriceMessage): Price => ({
      currencyCode: price.currencyCode,
      decimals: price.decimals,
      priceSetId: price.priceSetId,
      value: price.value,
    }));
  }
}
