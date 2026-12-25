import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'product.productType.update',
})
export class UpdateProductTypeCommand {
  public readonly id: string;
  public readonly value: string;
  public readonly storeId: string;

  constructor(properties: UpdateProductTypeCommand) {
    this.id = properties.id;
    this.value = properties.value;
    this.storeId = properties.storeId;
  }
}
