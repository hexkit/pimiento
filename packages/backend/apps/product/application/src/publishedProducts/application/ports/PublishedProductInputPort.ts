import 'reflect-metadata';

import { type QueryBus } from '@inversifyjs/framework-cqrs';
import { queryBusIdentifier } from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { type PublishedProduct } from '../../domain/models/PublishedProduct.js';
import { PublishedProductFindQuery } from '../models/PublishedProductFindQuery.js';

@injectable()
export class PublishedProductInputPort {
  readonly #queryBus: QueryBus;

  constructor(
    @inject(queryBusIdentifier)
    queryBus: QueryBus,
  ) {
    this.#queryBus = queryBus;
  }

  public async findMany(
    properties: PublishedProductFindQuery,
  ): Promise<PublishedProduct[]> {
    return this.#queryBus.send<PublishedProduct[]>(
      new PublishedProductFindQuery(properties),
    );
  }

  public async findOne(
    properties: PublishedProductFindQuery,
  ): Promise<PublishedProduct | null> {
    const [publishedProduct]: PublishedProduct[] =
      await this.findMany(properties);

    return publishedProduct ?? null;
  }
}
