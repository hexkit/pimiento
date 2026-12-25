import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'product.storeEntityRef.add',
})
export class AddStoreEntityRefsCommand {
  public readonly ids: readonly string[];

  constructor(ids: readonly string[]) {
    this.ids = [...ids];
  }
}
