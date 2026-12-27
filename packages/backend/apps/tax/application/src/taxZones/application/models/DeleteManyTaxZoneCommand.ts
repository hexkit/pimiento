import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'tax.taxZone.deleteMany',
})
export class DeleteManyTaxZoneCommand {
  public readonly ids: readonly string[];
  public readonly storeId: string;

  constructor(properties: DeleteManyTaxZoneCommand) {
    this.ids = properties.ids;
    this.storeId = properties.storeId;
  }
}
