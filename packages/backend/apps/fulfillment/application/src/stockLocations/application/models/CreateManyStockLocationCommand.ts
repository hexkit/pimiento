import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type CreateStockLocationCommand } from './CreateStockLocationCommand.js';

@Command({
  identifier: 'fulfillment.stockLocation.createMany',
})
export class CreateManyStockLocationCommand {
  public readonly stockLocations: readonly CreateStockLocationCommand[];

  constructor(stockLocations: readonly CreateStockLocationCommand[]) {
    this.stockLocations = stockLocations;
  }
}
