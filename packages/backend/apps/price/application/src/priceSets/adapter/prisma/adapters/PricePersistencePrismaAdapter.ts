import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import {
  type Price as PrismaPrice,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { isPrismaUnavailableError } from '../../../../prisma/adapter/calculations/isPrismaUnavailableError.js';
import { type PriceFindQuery } from '../../../application/models/PriceFindQuery.js';
import { PriceSetPersistenceUnavailableError } from '../../../application/models/PriceSetPersistenceUnavailableError.js';
import { type PricePersistenceOutputPort } from '../../../application/ports/PricePersistenceOutputPort.js';
import { type Price } from '../../../domain/models/Price.js';
import { PriceWhereInputFromFindFiltersBuilder } from '../builders/PriceWhereInputFromFindFiltersBuilder.js';

@injectable()
export class PricePersistencePrismaAdapter implements PricePersistenceOutputPort {
  readonly #priceWhereInputBuilder: PriceWhereInputFromFindFiltersBuilder =
    new PriceWhereInputFromFindFiltersBuilder();
  readonly #prismaClient: PrismaClient;

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async findMany(query: PriceFindQuery): Promise<Price[]> {
    let prices: PrismaPrice[];

    try {
      prices = await this.#prismaClient.price.findMany({
        orderBy: [{ currency_code: 'asc' }, { id: 'asc' }],
        where: this.#priceWhereInputBuilder.build(query.filters),
      });
    } catch (error: unknown) {
      if (isPrismaUnavailableError(error)) {
        throw new PriceSetPersistenceUnavailableError(error);
      }

      throw error;
    }

    return prices.map((price: PrismaPrice): Price => this.#toPrice(price));
  }

  public async findOne(query: PriceFindQuery): Promise<Price | null> {
    const [price]: Price[] = await this.findMany(query);

    return price ?? null;
  }

  #toPrice(price: PrismaPrice): Price {
    return {
      createdAt: price.created_at,
      currencyCode: price.currency_code,
      decimals: price.decimals,
      id: price.id,
      priceSetId: price.price_set_id,
      updatedAt: price.updated_at,
      value: price.value,
    };
  }
}
