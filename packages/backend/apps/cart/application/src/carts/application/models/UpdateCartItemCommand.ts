import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'cart.cartItem.update',
})
export class UpdateCartItemCommand {
  public readonly cartId: string;
  public readonly id: string;
  public readonly quantity: number;
  public readonly userId: string;

  constructor(properties: UpdateCartItemCommand) {
    this.cartId = properties.cartId;
    this.id = properties.id;
    this.quantity = properties.quantity;
    this.userId = properties.userId;
  }
}
