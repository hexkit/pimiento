import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'product.productCategory.deleteMany',
})
export class DeleteManyProductCategoryCommand {
  public readonly ids: readonly string[];
  public readonly storeId: string;

  constructor(properties: DeleteManyProductCategoryCommand) {
    this.ids = properties.ids;
    this.storeId = properties.storeId;
  }
}
