import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type CreateTaxZoneCommand } from './CreateTaxZoneCommand.js';

@Command({
  identifier: 'tax.taxZone.createMany',
})
export class CreateManyTaxZoneCommand {
  public readonly storeId: string;
  public readonly taxZones: readonly CreateTaxZoneCommand[];

  constructor(properties: CreateManyTaxZoneCommand) {
    this.storeId = properties.storeId;
    this.taxZones = properties.taxZones;
  }
}
