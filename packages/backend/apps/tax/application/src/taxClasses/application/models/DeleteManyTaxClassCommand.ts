import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'tax.taxClass.deleteMany',
})
export class DeleteManyTaxClassCommand {
  public readonly ids: readonly string[];
  public readonly storeId: string;

  constructor(properties: DeleteManyTaxClassCommand) {
    this.ids = properties.ids;
    this.storeId = properties.storeId;
  }
}
