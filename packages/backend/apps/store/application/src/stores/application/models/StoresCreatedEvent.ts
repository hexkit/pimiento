import 'reflect-metadata';

import { Event } from '@inversifyjs/framework-cqrs';
import { Amqp1Dot0TransportDeclaration } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';
import { amqpConnectionIdentifier } from '@pimiento/backend-amqp';
import {
  STORES_CREATED_ADDRESS,
  STORES_CREATED_SUBJECT,
} from '@pimiento/backend-store-store-events';

@Event({
  identifier: STORES_CREATED_SUBJECT,
  transports: [
    new Amqp1Dot0TransportDeclaration({
      address: STORES_CREATED_ADDRESS,
      connectionIdentifier: amqpConnectionIdentifier,
    }),
  ],
})
export class StoresCreatedEvent {
  public readonly ids: readonly string[];

  constructor(ids: readonly string[]) {
    this.ids = [...ids];
  }
}
