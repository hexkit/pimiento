import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'cart.cartShippingMethod.delete',
})
export class DeleteCartShippingMethodCommand {
  public readonly cartId: string;
  public readonly id: string;
  public readonly userId: string;

  constructor(properties: DeleteCartShippingMethodCommand) {
    this.cartId = properties.cartId;
    this.id = properties.id;
    this.userId = properties.userId;
  }
}
