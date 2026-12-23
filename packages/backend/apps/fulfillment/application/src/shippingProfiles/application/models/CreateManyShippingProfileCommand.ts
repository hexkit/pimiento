import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type CreateShippingProfileCommand } from './CreateShippingProfileCommand.js';

@Command({
  identifier: 'fulfillment.shippingProfile.createMany',
})
export class CreateManyShippingProfileCommand {
  public readonly shippingProfiles: readonly CreateShippingProfileCommand[];

  constructor(shippingProfiles: readonly CreateShippingProfileCommand[]) {
    this.shippingProfiles = shippingProfiles;
  }
}
