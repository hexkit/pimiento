import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'product.productOption.deleteMany',
})
export class DeleteManyProductOptionCommand {
  public readonly ids: readonly string[];
  public readonly storeId: string;

  constructor(properties: DeleteManyProductOptionCommand) {
    this.ids = properties.ids;
    this.storeId = properties.storeId;
  }
}
