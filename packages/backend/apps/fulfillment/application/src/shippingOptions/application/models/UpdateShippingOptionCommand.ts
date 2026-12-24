import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type PriceSetToCreate } from '../../../priceSets/application/models/PriceSetToCreate.js';
import { type ShippingOptionToUpdate } from './ShippingOptionToUpdate.js';

@Command({
  identifier: 'fulfillment.shippingOption.update',
})
export class UpdateShippingOptionCommand {
  public readonly id: string;
  public readonly name: string | undefined;
  public readonly priceSet: PriceSetToCreate | undefined;
  public readonly serviceZoneId: string | undefined;
  public readonly shippingProfileId: string;
  public readonly storeId: string;

  constructor(properties: ShippingOptionToUpdate) {
    this.id = properties.id;
    this.name = properties.name;
    this.priceSet = properties.priceSet;
    this.serviceZoneId = properties.serviceZoneId;
    this.shippingProfileId = properties.shippingProfileId;
    this.storeId = properties.storeId;
  }
}
