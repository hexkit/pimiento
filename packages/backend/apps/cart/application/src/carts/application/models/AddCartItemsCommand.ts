import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type CartItemToAdd } from './CartItemToAdd.js';

@Command({
  identifier: 'cart.cartItem.addMany',
})
export class AddCartItemsCommand {
  public readonly cartId: string;
  public readonly expectedCountryCode: string | undefined;
  public readonly items: readonly CartItemToAdd[];
  public readonly userId: string;

  constructor(
    properties: Pick<AddCartItemsCommand, 'cartId' | 'items' | 'userId'> &
      Partial<AddCartItemsCommand>,
  ) {
    this.cartId = properties.cartId;
    this.expectedCountryCode = properties.expectedCountryCode;
    this.items = properties.items;
    this.userId = properties.userId;
  }
}
