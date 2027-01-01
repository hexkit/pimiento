import 'reflect-metadata';

import { type QueryBus } from '@inversifyjs/framework-cqrs';
import { queryBusIdentifier } from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { type CartShippingOption } from '../../domain/models/CartShippingOption.js';
import { CartShippingOptionFindQuery } from '../models/CartShippingOptionFindQuery.js';

@injectable()
export class CartShippingOptionInputPort {
  readonly #queryBus: QueryBus;

  constructor(
    @inject(queryBusIdentifier)
    queryBus: QueryBus,
  ) {
    this.#queryBus = queryBus;
  }

  public async findMany(
    properties: CartShippingOptionFindQuery,
  ): Promise<CartShippingOption[]> {
    return this.#queryBus.send<CartShippingOption[]>(
      new CartShippingOptionFindQuery(properties),
    );
  }

  public async findOne(
    properties: CartShippingOptionFindQuery,
  ): Promise<CartShippingOption | null> {
    const [cartShippingOption]: CartShippingOption[] =
      await this.findMany(properties);

    return cartShippingOption ?? null;
  }
}
