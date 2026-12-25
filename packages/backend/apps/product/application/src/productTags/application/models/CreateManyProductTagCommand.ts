import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type CreateProductTagCommand } from './CreateProductTagCommand.js';

@Command({
  identifier: 'product.productTag.createMany',
})
export class CreateManyProductTagCommand {
  public readonly productTags: readonly CreateProductTagCommand[];

  constructor(productTags: readonly CreateProductTagCommand[]) {
    this.productTags = productTags;
  }
}
