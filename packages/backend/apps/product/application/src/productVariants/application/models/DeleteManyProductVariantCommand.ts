import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'product.productVariant.deleteMany',
})
export class DeleteManyProductVariantCommand {
  public readonly ids: readonly string[];
  public readonly productId: string;
  public readonly storeId: string;

  constructor(properties: DeleteManyProductVariantCommand) {
    this.ids = properties.ids;
    this.productId = properties.productId;
    this.storeId = properties.storeId;
  }
}
