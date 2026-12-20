import 'reflect-metadata';

import { Event } from '@inversifyjs/framework-cqrs';
import { Amqp1Dot0TransportDeclaration } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';
import { amqpConnectionIdentifier } from '@pimiento/backend-amqp';
import {
  USERS_DELETED_ADDRESS,
  USERS_DELETED_SUBJECT,
} from '@pimiento/backend-auth-user-events';

@Event({
  identifier: USERS_DELETED_SUBJECT,
  transports: [
    new Amqp1Dot0TransportDeclaration({
      address: USERS_DELETED_ADDRESS,
      connectionIdentifier: amqpConnectionIdentifier,
    }),
  ],
})
export class UsersDeletedEvent {
  public readonly ids: readonly string[];

  constructor(ids: readonly string[]) {
    this.ids = [...ids];
  }
}
