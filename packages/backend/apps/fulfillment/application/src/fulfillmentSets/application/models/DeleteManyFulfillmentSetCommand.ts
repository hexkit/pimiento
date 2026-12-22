import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'fulfillment.fulfillmentSet.deleteMany',
})
export class DeleteManyFulfillmentSetCommand {
  public readonly ids: readonly string[];
  public readonly storeId: string;

  constructor(properties: DeleteManyFulfillmentSetCommand) {
    this.ids = properties.ids;
    this.storeId = properties.storeId;
  }
}
