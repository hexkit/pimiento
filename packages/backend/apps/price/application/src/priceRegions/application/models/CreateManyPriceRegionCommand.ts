import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type CreatePriceRegionCommand } from './CreatePriceRegionCommand.js';

@Command({
  identifier: 'price.priceRegion.createMany',
})
export class CreateManyPriceRegionCommand {
  public readonly priceRegions: readonly CreatePriceRegionCommand[];

  constructor(priceRegions: readonly CreatePriceRegionCommand[]) {
    this.priceRegions = priceRegions;
  }
}
