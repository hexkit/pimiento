import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type TaxRequirementStep } from '../../domain/models/TaxRequirementStep.js';

@Command({
  identifier: 'tax.taxRequirement.update',
})
export class UpdateTaxRequirementCommand {
  public readonly id: string;
  public readonly name: string | undefined;
  public readonly steps: readonly TaxRequirementStep[] | undefined;
  public readonly storeId: string;

  constructor(properties: UpdateTaxRequirementCommand) {
    this.id = properties.id;
    this.name = properties.name;
    this.steps = properties.steps;
    this.storeId = properties.storeId;
  }
}
