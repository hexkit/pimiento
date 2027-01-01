import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import {
  type PriceRegionCountry as PrismaPriceRegionCountry,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { buildPageArgs } from '../../../../prisma/adapter/calculations/buildPageArgs.js';
import { isPrismaUnavailableError } from '../../../../prisma/adapter/calculations/isPrismaUnavailableError.js';
import { type PriceRegionCountryFindQuery } from '../../../application/models/PriceRegionCountryFindQuery.js';
import { PriceRegionPersistenceUnavailableError } from '../../../application/models/PriceRegionPersistenceUnavailableError.js';
import { type PriceRegionCountryPersistenceOutputPort } from '../../../application/ports/PriceRegionCountryPersistenceOutputPort.js';
import { type PriceRegionCountry } from '../../../domain/models/PriceRegionCountry.js';
import { PriceRegionCountryWhereInputFromFindFiltersBuilder } from '../builders/PriceRegionCountryWhereInputFromFindFiltersBuilder.js';

@injectable()
export class PriceRegionCountryPersistencePrismaAdapter implements PriceRegionCountryPersistenceOutputPort {
  readonly #priceRegionCountryWhereInputBuilder: PriceRegionCountryWhereInputFromFindFiltersBuilder =
    new PriceRegionCountryWhereInputFromFindFiltersBuilder();
  readonly #prismaClient: PrismaClient;

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async findMany(
    query: PriceRegionCountryFindQuery,
  ): Promise<PriceRegionCountry[]> {
    let priceRegionCountries: PrismaPriceRegionCountry[];

    try {
      priceRegionCountries =
        await this.#prismaClient.priceRegionCountry.findMany({
          ...buildPageArgs(query.pagination),
          orderBy: [{ country_code: 'asc' }, { id: 'asc' }],
          where: this.#priceRegionCountryWhereInputBuilder.build(query.filters),
        });
    } catch (error: unknown) {
      if (isPrismaUnavailableError(error)) {
        throw new PriceRegionPersistenceUnavailableError(error);
      }

      throw error;
    }

    return priceRegionCountries.map(
      (priceRegionCountry: PrismaPriceRegionCountry): PriceRegionCountry =>
        this.#toPriceRegionCountry(priceRegionCountry),
    );
  }

  public async findOne(
    query: PriceRegionCountryFindQuery,
  ): Promise<PriceRegionCountry | null> {
    const [priceRegionCountry]: PriceRegionCountry[] =
      await this.findMany(query);

    return priceRegionCountry ?? null;
  }

  #toPriceRegionCountry(
    priceRegionCountry: PrismaPriceRegionCountry,
  ): PriceRegionCountry {
    return {
      countryCode: priceRegionCountry.country_code,
      id: priceRegionCountry.id,
      regionId: priceRegionCountry.region_id,
    };
  }
}
