import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type TaxZoneArea } from '../../domain/models/TaxZoneArea.js';

@Command({
  identifier: 'tax.taxZone.update',
})
export class UpdateTaxZoneCommand {
  public readonly areas: readonly TaxZoneArea[] | undefined;
  public readonly id: string;
  public readonly name: string | undefined;
  public readonly storeId: string;

  constructor(properties: UpdateTaxZoneCommand) {
    this.areas = properties.areas;
    this.id = properties.id;
    this.name = properties.name;
    this.storeId = properties.storeId;
  }
}
