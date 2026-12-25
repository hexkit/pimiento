import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type CreateProductCategoryCommand } from './CreateProductCategoryCommand.js';

@Command({
  identifier: 'product.productCategory.createMany',
})
export class CreateManyProductCategoryCommand {
  public readonly productCategories: readonly CreateProductCategoryCommand[];

  constructor(productCategories: readonly CreateProductCategoryCommand[]) {
    this.productCategories = productCategories;
  }
}
