import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type CreateShippingOptionCommand } from './CreateShippingOptionCommand.js';

@Command({
  identifier: 'fulfillment.shippingOption.createMany',
})
export class CreateManyShippingOptionCommand {
  public readonly shippingOptions: readonly CreateShippingOptionCommand[];
  public readonly storeId: string;

  constructor(properties: CreateManyShippingOptionCommand) {
    this.shippingOptions = properties.shippingOptions;
    this.storeId = properties.storeId;
  }
}
