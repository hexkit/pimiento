import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'price.priceRegion.deleteMany',
})
export class DeleteManyPriceRegionCommand {
  public readonly ids: readonly string[];
  public readonly storeId: string;

  constructor(properties: DeleteManyPriceRegionCommand) {
    this.ids = properties.ids;
    this.storeId = properties.storeId;
  }
}
