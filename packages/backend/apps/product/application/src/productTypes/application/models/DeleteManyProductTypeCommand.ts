import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'product.productType.deleteMany',
})
export class DeleteManyProductTypeCommand {
  public readonly ids: readonly string[];
  public readonly storeId: string;

  constructor(properties: DeleteManyProductTypeCommand) {
    this.ids = properties.ids;
    this.storeId = properties.storeId;
  }
}
