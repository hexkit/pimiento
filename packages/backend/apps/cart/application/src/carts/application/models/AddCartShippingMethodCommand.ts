import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'cart.cartShippingMethod.add',
})
export class AddCartShippingMethodCommand {
  public readonly cartId: string;
  public readonly id: string;
  public readonly shippingOptionId: string;
  public readonly userId: string;

  constructor(properties: AddCartShippingMethodCommand) {
    this.cartId = properties.cartId;
    this.id = properties.id;
    this.shippingOptionId = properties.shippingOptionId;
    this.userId = properties.userId;
  }
}
