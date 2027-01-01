import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type Currency } from '../../../prices/domain/models/Currency.js';

@Command({
  identifier: 'cart.cart.create',
})
export class CreateCartCommand {
  public readonly countryCode: string;
  public readonly createdAt: Date;
  /** The one of the country in the store, if the store serves it. */
  public readonly currency: Currency | null;
  public readonly deadline: Date;
  public readonly id: string;
  public readonly storeId: string;
  public readonly userId: string;

  constructor(properties: CreateCartCommand) {
    this.countryCode = properties.countryCode;
    this.createdAt = properties.createdAt;
    this.currency = properties.currency;
    this.deadline = properties.deadline;
    this.id = properties.id;
    this.storeId = properties.storeId;
    this.userId = properties.userId;
  }
}
