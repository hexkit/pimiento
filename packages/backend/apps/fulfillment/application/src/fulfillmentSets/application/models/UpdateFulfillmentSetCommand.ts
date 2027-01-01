import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type FulfillmentSetToUpdate } from './FulfillmentSetToUpdate.js';

@Command({
  identifier: 'fulfillment.fulfillmentSet.update',
})
export class UpdateFulfillmentSetCommand {
  public readonly id: string;
  public readonly name: string | undefined;
  public readonly stockLocationId: string | undefined;
  public readonly storeId: string;

  constructor(properties: FulfillmentSetToUpdate) {
    this.id = properties.id;
    this.name = properties.name;
    this.stockLocationId = properties.stockLocationId;
    this.storeId = properties.storeId;
  }
}
