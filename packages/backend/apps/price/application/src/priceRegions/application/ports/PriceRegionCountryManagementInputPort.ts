import 'reflect-metadata';

import { type QueryBus } from '@inversifyjs/framework-cqrs';
import { queryBusIdentifier } from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { type PriceRegionCountry } from '../../domain/models/PriceRegionCountry.js';
import { PriceRegionCountryFindQuery } from '../models/PriceRegionCountryFindQuery.js';

@injectable()
export class PriceRegionCountryManagementInputPort {
  readonly #queryBus: QueryBus;

  constructor(
    @inject(queryBusIdentifier)
    queryBus: QueryBus,
  ) {
    this.#queryBus = queryBus;
  }

  public async findMany(
    properties: PriceRegionCountryFindQuery,
  ): Promise<PriceRegionCountry[]> {
    return this.#queryBus.send<PriceRegionCountry[]>(
      new PriceRegionCountryFindQuery(properties),
    );
  }

  public async findOne(
    properties: PriceRegionCountryFindQuery,
  ): Promise<PriceRegionCountry | null> {
    const [priceRegionCountry]: PriceRegionCountry[] =
      await this.findMany(properties);

    return priceRegionCountry ?? null;
  }
}
