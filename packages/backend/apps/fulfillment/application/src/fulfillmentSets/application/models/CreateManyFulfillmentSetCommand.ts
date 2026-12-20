import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type CreateFulfillmentSetCommand } from './CreateFulfillmentSetCommand.js';

@Command({
  identifier: 'fulfillment.fulfillmentSet.createMany',
})
export class CreateManyFulfillmentSetCommand {
  public readonly fulfillmentSets: readonly CreateFulfillmentSetCommand[];

  constructor(fulfillmentSets: readonly CreateFulfillmentSetCommand[]) {
    this.fulfillmentSets = fulfillmentSets;
  }
}
