import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type CreateServiceZoneCommand } from './CreateServiceZoneCommand.js';

@Command({
  identifier: 'fulfillment.serviceZone.createMany',
})
export class CreateManyServiceZoneCommand {
  public readonly serviceZones: readonly CreateServiceZoneCommand[];

  constructor(serviceZones: readonly CreateServiceZoneCommand[]) {
    this.serviceZones = serviceZones;
  }
}
