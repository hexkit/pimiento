import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type CreateProductCommand } from './CreateProductCommand.js';

@Command({
  identifier: 'product.product.createMany',
})
export class CreateManyProductCommand {
  public readonly products: readonly CreateProductCommand[];
  public readonly storeId: string;

  constructor(properties: CreateManyProductCommand) {
    this.products = properties.products;
    this.storeId = properties.storeId;
  }
}
