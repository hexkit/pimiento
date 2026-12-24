import 'reflect-metadata';

import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import { readRepeatedFilter } from '@pimiento/backend-grpc';
import {
  type Price,
  type PriceFindQuery,
  PriceManagementInputPort,
} from '@pimiento/backend-price-application';
import {
  type FindManyPriceResponse,
  type FindOnePriceResponse,
  type Price as PriceMessage,
  type PriceFindQuery as PriceFindQueryMessage,
  PriceServiceService,
} from '@pimiento/backend-price-currency-grpc';
import { inject } from 'inversify';

import { PriceGrpcErrorFilter } from '../../../../errors/adapter/grpc/filters/PriceGrpcErrorFilter.js';

@Service(PriceServiceService)
@UseErrorFilter(PriceGrpcErrorFilter)
export class PriceGrpcService {
  readonly #priceManagementInputPort: PriceManagementInputPort;

  constructor(
    @inject(PriceManagementInputPort)
    priceManagementInputPort: PriceManagementInputPort,
  ) {
    this.#priceManagementInputPort = priceManagementInputPort;
  }

  @RPC('findMany')
  public async findMany(call: {
    request: PriceFindQueryMessage;
  }): Promise<FindManyPriceResponse> {
    const prices: Price[] = await this.#priceManagementInputPort.findMany(
      this.#toPriceFindQuery(call.request),
    );

    return {
      prices: prices.map((price: Price): PriceMessage =>
        this.#toPriceMessage(price),
      ),
    };
  }

  @RPC('findOne')
  public async findOne(call: {
    request: PriceFindQueryMessage;
  }): Promise<FindOnePriceResponse> {
    const price: Price | null = await this.#priceManagementInputPort.findOne(
      this.#toPriceFindQuery(call.request),
    );

    return price === null ? {} : { price: this.#toPriceMessage(price) };
  }

  #toPriceFindQuery(query: PriceFindQueryMessage): PriceFindQuery {
    return {
      filters: {
        priceSetIds: readRepeatedFilter(query.filters?.priceSetIds),
      },
    };
  }

  #toPriceMessage(price: Price): PriceMessage {
    return {
      createdAt: price.createdAt,
      currencyCode: price.currencyCode,
      decimals: price.decimals,
      id: price.id,
      priceSetId: price.priceSetId,
      updatedAt: price.updatedAt,
      value: price.value,
    };
  }
}
