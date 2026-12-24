import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type CreatePriceCommand } from './CreatePriceCommand.js';

@Command({
  identifier: 'price.priceSet.update',
})
export class UpdatePriceSetCommand {
  public readonly id: string;
  public readonly prices: readonly CreatePriceCommand[];

  constructor(properties: UpdatePriceSetCommand) {
    this.id = properties.id;
    this.prices = properties.prices;
  }
}
