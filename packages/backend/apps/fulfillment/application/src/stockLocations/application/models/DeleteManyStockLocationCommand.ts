import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'fulfillment.stockLocation.deleteMany',
})
export class DeleteManyStockLocationCommand {
  public readonly ids: readonly string[];
  public readonly storeId: string;

  constructor(properties: DeleteManyStockLocationCommand) {
    this.ids = properties.ids;
    this.storeId = properties.storeId;
  }
}
