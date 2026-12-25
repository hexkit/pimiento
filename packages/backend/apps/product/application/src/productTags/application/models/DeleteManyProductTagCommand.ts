import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'product.productTag.deleteMany',
})
export class DeleteManyProductTagCommand {
  public readonly ids: readonly string[];
  public readonly storeId: string;

  constructor(properties: DeleteManyProductTagCommand) {
    this.ids = properties.ids;
    this.storeId = properties.storeId;
  }
}
