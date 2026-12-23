import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'fulfillment.shippingProfile.deleteMany',
})
export class DeleteManyShippingProfileCommand {
  public readonly ids: readonly string[];
  public readonly storeId: string;

  constructor(properties: DeleteManyShippingProfileCommand) {
    this.ids = properties.ids;
    this.storeId = properties.storeId;
  }
}
