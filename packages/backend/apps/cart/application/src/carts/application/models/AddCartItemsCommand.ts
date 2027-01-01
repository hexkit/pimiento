import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type CartItemToAdd } from './CartItemToAdd.js';

@Command({
  identifier: 'cart.cartItem.addMany',
})
export class AddCartItemsCommand {
  public readonly cartId: string;
  public readonly items: readonly CartItemToAdd[];
  public readonly userId: string;

  constructor(properties: AddCartItemsCommand) {
    this.cartId = properties.cartId;
    this.items = properties.items;
    this.userId = properties.userId;
  }
}
