import 'reflect-metadata';

import { Event } from '@inversifyjs/framework-cqrs';
import { Amqp1Dot0TransportDeclaration } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';
import { amqpConnectionIdentifier } from '@pimiento/backend-amqp';
import {
  STORES_DELETED_ADDRESS,
  STORES_DELETED_SUBJECT,
} from '@pimiento/backend-store-store-events';

@Event({
  identifier: STORES_DELETED_SUBJECT,
  transports: [
    new Amqp1Dot0TransportDeclaration({
      address: STORES_DELETED_ADDRESS,
      connectionIdentifier: amqpConnectionIdentifier,
    }),
  ],
})
export class StoresDeletedEvent {
  public readonly ids: readonly string[];

  constructor(ids: readonly string[]) {
    this.ids = [...ids];
  }
}
