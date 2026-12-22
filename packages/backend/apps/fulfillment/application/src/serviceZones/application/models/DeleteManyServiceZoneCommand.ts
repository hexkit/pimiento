import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'fulfillment.serviceZone.deleteMany',
})
export class DeleteManyServiceZoneCommand {
  public readonly fulfillmentSetId: string;
  public readonly ids: readonly string[];
  public readonly storeId: string;

  constructor(properties: DeleteManyServiceZoneCommand) {
    this.fulfillmentSetId = properties.fulfillmentSetId;
    this.ids = properties.ids;
    this.storeId = properties.storeId;
  }
}
