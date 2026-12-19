import 'reflect-metadata';

import { Event } from '@inversifyjs/framework-cqrs';
import { Amqp1Dot0TransportDeclaration } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';
import { amqpConnectionIdentifier } from '@pimiento/backend-amqp';

@Event({
  identifier: 'auth.users.created',
  transports: [
    new Amqp1Dot0TransportDeclaration({
      address: '/exchanges/users.created',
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
