import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'cart.cartItem.delete',
})
export class DeleteCartItemCommand {
  public readonly cartId: string;
  public readonly id: string;
  public readonly userId: string;

  constructor(properties: DeleteCartItemCommand) {
    this.cartId = properties.cartId;
    this.id = properties.id;
    this.userId = properties.userId;
  }
}
