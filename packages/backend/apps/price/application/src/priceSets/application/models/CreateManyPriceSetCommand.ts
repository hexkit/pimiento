import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type CreatePriceSetCommand } from './CreatePriceSetCommand.js';

@Command({
  identifier: 'price.priceSet.createMany',
})
export class CreateManyPriceSetCommand {
  public readonly priceSets: readonly CreatePriceSetCommand[];

  constructor(priceSets: readonly CreatePriceSetCommand[]) {
    this.priceSets = priceSets;
  }
}
