import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type ProductOptionValueToSet } from './ProductOptionValueToSet.js';

@Command({
  identifier: 'product.productOption.update',
})
export class UpdateProductOptionCommand {
  public readonly id: string;
  public readonly storeId: string;
  public readonly title: string | undefined;
  public readonly values: readonly ProductOptionValueToSet[] | undefined;

  constructor(properties: UpdateProductOptionCommand) {
    this.id = properties.id;
    this.storeId = properties.storeId;
    this.title = properties.title;
    this.values = properties.values;
  }
}
