import 'reflect-metadata';

import { type QueryBus } from '@inversifyjs/framework-cqrs';
import { queryBusIdentifier } from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { type PublishedProductVariant } from '../../domain/models/PublishedProductVariant.js';
import { PublishedProductVariantFindQuery } from '../models/PublishedProductVariantFindQuery.js';

@injectable()
export class PublishedProductVariantInputPort {
  readonly #queryBus: QueryBus;

  constructor(
    @inject(queryBusIdentifier)
    queryBus: QueryBus,
  ) {
    this.#queryBus = queryBus;
  }

  public async findMany(
    properties: PublishedProductVariantFindQuery,
  ): Promise<PublishedProductVariant[]> {
    return this.#queryBus.send<PublishedProductVariant[]>(
      new PublishedProductVariantFindQuery(properties),
    );
  }

  public async findOne(
    properties: PublishedProductVariantFindQuery,
  ): Promise<PublishedProductVariant | null> {
    const [publishedProductVariant]: PublishedProductVariant[] =
      await this.findMany(properties);

    return publishedProductVariant ?? null;
  }
}
