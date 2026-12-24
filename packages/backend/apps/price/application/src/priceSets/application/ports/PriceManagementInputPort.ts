import 'reflect-metadata';

import { type QueryBus } from '@inversifyjs/framework-cqrs';
import { queryBusIdentifier } from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { type Price } from '../../domain/models/Price.js';
import { PriceFindQuery } from '../models/PriceFindQuery.js';

@injectable()
export class PriceManagementInputPort {
  readonly #queryBus: QueryBus;

  constructor(
    @inject(queryBusIdentifier)
    queryBus: QueryBus,
  ) {
    this.#queryBus = queryBus;
  }

  public async findMany(properties: PriceFindQuery): Promise<Price[]> {
    return this.#queryBus.send<Price[]>(new PriceFindQuery(properties));
  }

  public async findOne(properties: PriceFindQuery): Promise<Price | null> {
    const [price]: Price[] = await this.findMany(properties);

    return price ?? null;
  }
}
