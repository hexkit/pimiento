import 'reflect-metadata';

import { Event } from '@inversifyjs/framework-cqrs';
import { Amqp1Dot0TransportDeclaration } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';
import { amqpConnectionIdentifier } from '@pimiento/backend-amqp';
import {
  SHIPPING_PROFILES_DELETED_ADDRESS,
  SHIPPING_PROFILES_DELETED_SUBJECT,
} from '@pimiento/backend-fulfillment-events';

@Event({
  identifier: SHIPPING_PROFILES_DELETED_SUBJECT,
  transports: [
    new Amqp1Dot0TransportDeclaration({
      address: SHIPPING_PROFILES_DELETED_ADDRESS,
      connectionIdentifier: amqpConnectionIdentifier,
    }),
  ],
})
export class ShippingProfilesDeletedEvent {
  public readonly ids: readonly string[];

  constructor(ids: readonly string[]) {
    this.ids = [...ids];
  }
}
