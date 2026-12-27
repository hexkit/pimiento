import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'tax.tax.deleteMany',
})
export class DeleteManyTaxCommand {
  public readonly ids: readonly string[];
  public readonly storeId: string;

  constructor(properties: DeleteManyTaxCommand) {
    this.ids = properties.ids;
    this.storeId = properties.storeId;
  }
}
