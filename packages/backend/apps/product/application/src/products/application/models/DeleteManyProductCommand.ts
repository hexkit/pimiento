import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'product.product.deleteMany',
})
export class DeleteManyProductCommand {
  public readonly ids: readonly string[];
  public readonly storeId: string;

  constructor(properties: DeleteManyProductCommand) {
    this.ids = properties.ids;
    this.storeId = properties.storeId;
  }
}
