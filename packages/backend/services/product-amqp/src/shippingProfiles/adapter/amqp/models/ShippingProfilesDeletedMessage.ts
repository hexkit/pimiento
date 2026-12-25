import 'reflect-metadata';

import { Event } from '@inversifyjs/framework-cqrs';

@Event({
  identifier: 'product.shipping-profiles.deleted',
})
export class ShippingProfilesDeletedMessage {
  public readonly ids: readonly string[];

  constructor(ids: readonly string[]) {
    this.ids = ids;
  }
}
