import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'fulfillment.shippingOption.deleteMany',
})
export class DeleteManyShippingOptionCommand {
  public readonly ids: readonly string[];
  public readonly shippingProfileId: string;
  public readonly storeId: string;

  constructor(properties: DeleteManyShippingOptionCommand) {
    this.ids = properties.ids;
    this.shippingProfileId = properties.shippingProfileId;
    this.storeId = properties.storeId;
  }
}
