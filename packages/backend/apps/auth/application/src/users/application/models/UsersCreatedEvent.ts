import 'reflect-metadata';

import { Event } from '@inversifyjs/framework-cqrs';
import { Amqp1Dot0TransportDeclaration } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';
import { amqpConnectionIdentifier } from '@pimiento/backend-amqp';
import {
  USERS_CREATED_ADDRESS,
  USERS_CREATED_SUBJECT,
} from '@pimiento/backend-auth-user-events';

@Event({
  identifier: USERS_CREATED_SUBJECT,
  transports: [
    new Amqp1Dot0TransportDeclaration({
      address: USERS_CREATED_ADDRESS,
      connectionIdentifier: amqpConnectionIdentifier,
    }),
  ],
})
export class UsersCreatedEvent {
  public readonly ids: readonly string[];

  constructor(ids: readonly string[]) {
    this.ids = [...ids];
  }
}
