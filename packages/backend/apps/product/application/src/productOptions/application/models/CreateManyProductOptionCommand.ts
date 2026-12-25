import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type CreateProductOptionCommand } from './CreateProductOptionCommand.js';

@Command({
  identifier: 'product.productOption.createMany',
})
export class CreateManyProductOptionCommand {
  public readonly productOptions: readonly CreateProductOptionCommand[];

  constructor(productOptions: readonly CreateProductOptionCommand[]) {
    this.productOptions = productOptions;
  }
}
