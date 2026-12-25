import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type CreateProductVariantCommand } from './CreateProductVariantCommand.js';

@Command({
  identifier: 'product.productVariant.createMany',
})
export class CreateManyProductVariantCommand {
  public readonly productId: string;
  public readonly productVariants: readonly CreateProductVariantCommand[];
  public readonly storeId: string;

  constructor(properties: CreateManyProductVariantCommand) {
    this.productId = properties.productId;
    this.productVariants = properties.productVariants;
    this.storeId = properties.storeId;
  }
}
