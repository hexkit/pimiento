import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type AddGeoZoneCommand } from './AddGeoZoneCommand.js';

@Command({
  identifier: 'fulfillment.geoZone.add',
})
export class AddGeoZonesCommand {
  public readonly fulfillmentSetId: string;
  public readonly geoZones: readonly AddGeoZoneCommand[];
  public readonly serviceZoneId: string;
  public readonly storeId: string;

  constructor(properties: AddGeoZonesCommand) {
    this.fulfillmentSetId = properties.fulfillmentSetId;
    this.geoZones = properties.geoZones;
    this.serviceZoneId = properties.serviceZoneId;
    this.storeId = properties.storeId;
  }
}
