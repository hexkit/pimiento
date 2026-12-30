import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'product.indexedProduct.rebuild',
})
export class RebuildIndexedProductsCommand {}
