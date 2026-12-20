import 'reflect-metadata';

import {
  type CqrsEventHandler,
  EventHandler,
} from '@inversifyjs/framework-cqrs';
import {
  type Amqp1Dot0Message,
  type Amqp1Dot0MessageHandler,
  Amqp1Dot0TransportDeclaration,
} from '@inversifyjs/framework-cqrs-amqp/v1Dot0';
import { amqpConnectionIdentifier } from '@pimiento/backend-amqp';
import {
  parseUsersEventBody,
  USERS_DELETED_SUBJECT,
  type UsersEventBody,
} from '@pimiento/backend-auth-user-events';
import { UserEntityRefInputPort } from '@pimiento/backend-store-application';
import { inject, injectable } from 'inversify';

import { STORE_USERS_EVENTS_QUEUE_ADDRESS } from '../data/storeUsersEventsQueueAddress.js';
import { UsersDeletedMessage } from '../models/UsersDeletedMessage.js';

@EventHandler({
  event: UsersDeletedMessage,
  transports: [
    new Amqp1Dot0TransportDeclaration({
      address: STORE_USERS_EVENTS_QUEUE_ADDRESS,
      connectionIdentifier: amqpConnectionIdentifier,
    }),
  ],
})
@injectable()
export class UsersDeletedAmqpHandler
  implements
    Amqp1Dot0MessageHandler<UsersDeletedMessage>,
    CqrsEventHandler<UsersDeletedMessage>
{
  readonly #userEntityRefInputPort: UserEntityRefInputPort;

  constructor(
    @inject(UserEntityRefInputPort)
    userEntityRefInputPort: UserEntityRefInputPort,
  ) {
    this.#userEntityRefInputPort = userEntityRefInputPort;
  }

  public deserialize(
    message: Amqp1Dot0Message,
  ): UsersDeletedMessage | undefined {
    if (message.properties?.subject !== USERS_DELETED_SUBJECT) {
      return undefined;
    }

    const body: UsersEventBody | undefined = parseUsersEventBody(message);

    return body === undefined ? undefined : new UsersDeletedMessage(body.ids);
  }

  public async handle(message: UsersDeletedMessage): Promise<void> {
    await this.#userEntityRefInputPort.removeMany(message.ids);
  }
}
