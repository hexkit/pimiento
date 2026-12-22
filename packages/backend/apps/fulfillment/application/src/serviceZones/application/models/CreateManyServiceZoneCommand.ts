import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type CreateServiceZoneCommand } from './CreateServiceZoneCommand.js';

@Command({
  identifier: 'fulfillment.serviceZone.createMany',
})
export class CreateManyServiceZoneCommand {
  public readonly serviceZones: readonly CreateServiceZoneCommand[];
  public readonly storeId: string;

  constructor(properties: CreateManyServiceZoneCommand) {
    this.serviceZones = properties.serviceZones;
    this.storeId = properties.storeId;
  }
}
