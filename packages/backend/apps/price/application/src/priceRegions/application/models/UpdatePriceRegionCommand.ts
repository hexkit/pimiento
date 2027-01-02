import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type CreatePriceRegionCountryCommand } from './CreatePriceRegionCountryCommand.js';

@Command({
  identifier: 'price.priceRegion.update',
})
export class UpdatePriceRegionCommand {
  public readonly countries:
    | readonly CreatePriceRegionCountryCommand[]
    | undefined;
  public readonly currencyCode: string | undefined;
  public readonly id: string;
  public readonly name: string | undefined;
  public readonly pricesIncludeTax: boolean | undefined;
  public readonly storeId: string;

  constructor(properties: UpdatePriceRegionCommand) {
    this.countries = properties.countries;
    this.currencyCode = properties.currencyCode;
    this.id = properties.id;
    this.name = properties.name;
    this.pricesIncludeTax = properties.pricesIncludeTax;
    this.storeId = properties.storeId;
  }
}
