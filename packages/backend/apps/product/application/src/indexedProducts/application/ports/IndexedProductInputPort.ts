import 'reflect-metadata';

import { type QueryBus } from '@inversifyjs/framework-cqrs';
import { queryBusIdentifier } from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { type IndexedProduct } from '../../domain/models/IndexedProduct.js';
import { IndexedProductFindQuery } from '../models/IndexedProductFindQuery.js';

@injectable()
export class IndexedProductInputPort {
  readonly #queryBus: QueryBus;

  constructor(
    @inject(queryBusIdentifier)
    queryBus: QueryBus,
  ) {
    this.#queryBus = queryBus;
  }

  public async findMany(
    properties: IndexedProductFindQuery,
  ): Promise<IndexedProduct[]> {
    return this.#queryBus.send<IndexedProduct[]>(
      new IndexedProductFindQuery(properties),
    );
  }

  public async findOne(
    properties: IndexedProductFindQuery,
  ): Promise<IndexedProduct | null> {
    const [indexedProduct]: IndexedProduct[] = await this.findMany(properties);

    return indexedProduct ?? null;
  }
}
