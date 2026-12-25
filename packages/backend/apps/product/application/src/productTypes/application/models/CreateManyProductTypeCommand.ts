import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type CreateProductTypeCommand } from './CreateProductTypeCommand.js';

@Command({
  identifier: 'product.productType.createMany',
})
export class CreateManyProductTypeCommand {
  public readonly productTypes: readonly CreateProductTypeCommand[];

  constructor(productTypes: readonly CreateProductTypeCommand[]) {
    this.productTypes = productTypes;
  }
}
