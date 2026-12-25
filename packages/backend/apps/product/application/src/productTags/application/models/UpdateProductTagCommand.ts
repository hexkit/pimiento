import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'product.productTag.update',
})
export class UpdateProductTagCommand {
  public readonly id: string;
  public readonly value: string;
  public readonly storeId: string;

  constructor(properties: UpdateProductTagCommand) {
    this.id = properties.id;
    this.value = properties.value;
    this.storeId = properties.storeId;
  }
}
