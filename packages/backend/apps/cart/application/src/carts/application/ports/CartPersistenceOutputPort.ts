import { type ServiceIdentifier } from 'inversify';

import { type Cart } from '../../domain/models/Cart.js';
import { type ResolvedCart } from '../../domain/models/ResolvedCart.js';
import { type CartChanges } from '../models/CartChanges.js';
import { type CartFindQuery } from '../models/CartFindQuery.js';
import { type CartItemSnapshot } from '../models/CartItemSnapshot.js';
import { type CartOwnership } from '../models/CartOwnership.js';
import { type CartShippingMethodSnapshot } from '../models/CartShippingMethodSnapshot.js';
import { type CartToFill } from '../models/CartToFill.js';
import { type CreateCartCommand } from '../models/CreateCartCommand.js';
import { type DeleteCartItemCommand } from '../models/DeleteCartItemCommand.js';
import { type DeleteCartShippingMethodCommand } from '../models/DeleteCartShippingMethodCommand.js';
import { type UpdateCartItemCommand } from '../models/UpdateCartItemCommand.js';

export const cartPersistenceOutputPortIdentifier: ServiceIdentifier<CartPersistenceOutputPort> =
  Symbol.for('cart.CartPersistenceOutputPort');

/** A write is stored before its deadline or not at all. */
export interface CartPersistenceOutputPort {
  /** Adds to the quantity of the items the cart already has. */
  addItems(
    cart: CartToFill,
    items: readonly CartItemSnapshot[],
    deadline: Date,
  ): Promise<void>;
  /** Replaces the shipping method of the same shipping profile. */
  addShippingMethod(
    cart: CartOwnership,
    shippingMethod: CartShippingMethodSnapshot,
    deadline: Date,
  ): Promise<void>;
  /** Stores everything the cart was resolved with, unless it changed since. */
  complete(
    cart: ResolvedCart,
    completedAt: Date,
    deadline: Date,
  ): Promise<void>;
  create(command: CreateCartCommand): Promise<void>;
  deleteItem(command: DeleteCartItemCommand, deadline: Date): Promise<void>;
  deleteShippingMethod(
    command: DeleteCartShippingMethodCommand,
    deadline: Date,
  ): Promise<void>;
  findMany(query: CartFindQuery): Promise<Cart[]>;
  findOne(query: CartFindQuery): Promise<Cart | null>;
  /** Changes the cart, unless it changed since it was read. */
  update(cart: Cart, changes: CartChanges, deadline: Date): Promise<void>;
  updateItem(command: UpdateCartItemCommand, deadline: Date): Promise<void>;
}
