import 'reflect-metadata';

import { Event } from '@inversifyjs/framework-cqrs';

@Event({
  identifier: 'fulfillment.stores.created',
})
export class StoresCreatedMessage {
  public readonly ids: readonly string[];

  constructor(ids: readonly string[]) {
    this.ids = ids;
  }
}
