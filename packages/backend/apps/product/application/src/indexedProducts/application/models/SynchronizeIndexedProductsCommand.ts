import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'product.indexedProduct.synchronizeMany',
})
export class SynchronizeIndexedProductsCommand {
  public readonly productIds: readonly string[];

  constructor(productIds: readonly string[]) {
    this.productIds = productIds;
  }
}
