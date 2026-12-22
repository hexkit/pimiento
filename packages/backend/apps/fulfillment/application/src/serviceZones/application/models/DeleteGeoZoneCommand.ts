import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'fulfillment.geoZone.delete',
})
export class DeleteGeoZoneCommand {
  public readonly fulfillmentSetId: string;
  public readonly id: string;
  public readonly serviceZoneId: string;
  public readonly storeId: string;

  constructor(properties: DeleteGeoZoneCommand) {
    this.fulfillmentSetId = properties.fulfillmentSetId;
    this.id = properties.id;
    this.serviceZoneId = properties.serviceZoneId;
    this.storeId = properties.storeId;
  }
}
