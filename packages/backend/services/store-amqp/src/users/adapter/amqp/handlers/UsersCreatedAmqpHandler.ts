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
  USERS_CREATED_SUBJECT,
  type UsersEventBody,
} from '@pimiento/backend-auth-user-events';
import { UserEntityRefInputPort } from '@pimiento/backend-store-application';
import { inject, injectable } from 'inversify';

import { STORE_USERS_EVENTS_QUEUE_ADDRESS } from '../data/storeUsersEventsQueueAddress.js';
import { UsersCreatedMessage } from '../models/UsersCreatedMessage.js';

@EventHandler({
  event: UsersCreatedMessage,
  transports: [
    new Amqp1Dot0TransportDeclaration({
      address: STORE_USERS_EVENTS_QUEUE_ADDRESS,
      connectionIdentifier: amqpConnectionIdentifier,
    }),
  ],
})
@injectable()
export class UsersCreatedAmqpHandler
  implements
    Amqp1Dot0MessageHandler<UsersCreatedMessage>,
    CqrsEventHandler<UsersCreatedMessage>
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
  ): UsersCreatedMessage | undefined {
    if (message.properties?.subject !== USERS_CREATED_SUBJECT) {
      return undefined;
    }

    const body: UsersEventBody | undefined = parseUsersEventBody(message);

    return body === undefined ? undefined : new UsersCreatedMessage(body.ids);
  }

  public async handle(message: UsersCreatedMessage): Promise<void> {
    await this.#userEntityRefInputPort.addMany(message.ids);
  }
}
