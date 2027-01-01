import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type CartAddress } from '../../domain/models/CartAddress.js';

@Command({
  identifier: 'cart.cart.update',
})
export class UpdateCartCommand {
  public readonly billingAddress: CartAddress | null | undefined;
  public readonly countryCode: string | undefined;
  public readonly id: string;
  public readonly shippingAddress: CartAddress | null | undefined;
  public readonly userId: string;

  constructor(properties: UpdateCartCommand) {
    this.billingAddress = properties.billingAddress;
    this.countryCode = properties.countryCode;
    this.id = properties.id;
    this.shippingAddress = properties.shippingAddress;
    this.userId = properties.userId;
  }
}
