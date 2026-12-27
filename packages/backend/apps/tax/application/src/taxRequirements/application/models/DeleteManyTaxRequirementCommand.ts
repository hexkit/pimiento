import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'tax.taxRequirement.deleteMany',
})
export class DeleteManyTaxRequirementCommand {
  public readonly ids: readonly string[];
  public readonly storeId: string;

  constructor(properties: DeleteManyTaxRequirementCommand) {
    this.ids = properties.ids;
    this.storeId = properties.storeId;
  }
}
