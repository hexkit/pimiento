import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type CreateTaxRequirementCommand } from './CreateTaxRequirementCommand.js';

@Command({
  identifier: 'tax.taxRequirement.createMany',
})
export class CreateManyTaxRequirementCommand {
  public readonly storeId: string;
  public readonly taxRequirements: readonly CreateTaxRequirementCommand[];

  constructor(properties: CreateManyTaxRequirementCommand) {
    this.storeId = properties.storeId;
    this.taxRequirements = properties.taxRequirements;
  }
}
