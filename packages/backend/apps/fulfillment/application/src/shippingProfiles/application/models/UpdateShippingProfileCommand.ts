import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'fulfillment.shippingProfile.update',
})
export class UpdateShippingProfileCommand {
  public readonly id: string;
  public readonly name: string;
  public readonly storeId: string;

  constructor(properties: UpdateShippingProfileCommand) {
    this.id = properties.id;
    this.name = properties.name;
    this.storeId = properties.storeId;
  }
}
