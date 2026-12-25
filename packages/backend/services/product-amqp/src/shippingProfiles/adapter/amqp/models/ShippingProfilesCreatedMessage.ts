import 'reflect-metadata';

import { Event } from '@inversifyjs/framework-cqrs';

@Event({
  identifier: 'product.shipping-profiles.created',
})
export class ShippingProfilesCreatedMessage {
  public readonly ids: readonly string[];

  constructor(ids: readonly string[]) {
    this.ids = ids;
  }
}
