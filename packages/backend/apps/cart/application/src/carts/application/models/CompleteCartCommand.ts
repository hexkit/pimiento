import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type ExpectedCartAmount } from './ExpectedCartAmount.js';

@Command({
  identifier: 'cart.cart.complete',
})
export class CompleteCartCommand {
  public readonly expectedAmount: ExpectedCartAmount;
  public readonly id: string;
  public readonly userId: string;

  constructor(properties: CompleteCartCommand) {
    this.expectedAmount = properties.expectedAmount;
    this.id = properties.id;
    this.userId = properties.userId;
  }
}
