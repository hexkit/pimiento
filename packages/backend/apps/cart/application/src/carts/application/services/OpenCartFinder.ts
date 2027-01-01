import 'reflect-metadata';

import { buildPagination } from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { type Cart } from '../../domain/models/Cart.js';
import { CartAlreadyCompletedError } from '../models/CartAlreadyCompletedError.js';
import { CartFindQuery } from '../models/CartFindQuery.js';
import { CartNotFoundError } from '../models/CartNotFoundError.js';
import { type CartOwnership } from '../models/CartOwnership.js';
import {
  type CartPersistenceOutputPort,
  cartPersistenceOutputPortIdentifier,
} from '../ports/CartPersistenceOutputPort.js';

/** Finds the cart a command changes. */
@injectable()
export class OpenCartFinder {
  readonly #cartPersistenceOutputPort: CartPersistenceOutputPort;

  constructor(
    @inject(cartPersistenceOutputPortIdentifier)
    cartPersistenceOutputPort: CartPersistenceOutputPort,
  ) {
    this.#cartPersistenceOutputPort = cartPersistenceOutputPort;
  }

  public async findOrThrow({ id, userId }: CartOwnership): Promise<Cart> {
    if (!isUuid(id) || !isUuid(userId)) {
      throw new CartNotFoundError();
    }

    const cart: Cart | null = await this.#cartPersistenceOutputPort.findOne(
      new CartFindQuery({
        filters: { ids: [id], userIds: [userId] },
        pagination: buildPagination({}),
      }),
    );

    if (cart === null) {
      throw new CartNotFoundError();
    }

    if (cart.completedAt !== null) {
      throw new CartAlreadyCompletedError();
    }

    return cart;
  }
}
