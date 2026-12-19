import { EventHandler } from '@inversifyjs/framework-cqrs';
import {
  type Amqp1Dot0Message,
  type Amqp1Dot0MessageHandler,
  Amqp1Dot0TransportDeclaration,
} from '@inversifyjs/framework-cqrs-amqp/v1Dot0';
import { amqpConnectionIdentifier } from '@pimiento/backend-amqp';
import { injectable } from 'inversify';

import { UsersCreatedEvent } from '../../../application/models/UsersCreatedEvent.js';

export const USERS_CREATED_EXCHANGE_ADDRESS: string =
  '/exchanges/users.created';

@EventHandler({
  event: UsersCreatedEvent,
  transports: [
    new Amqp1Dot0TransportDeclaration({
      address: USERS_CREATED_EXCHANGE_ADDRESS,
      connectionIdentifier: amqpConnectionIdentifier,
    }),
  ],
})
@injectable()
export class UsersCreatedEventAmqpRoute implements Amqp1Dot0MessageHandler<UsersCreatedEvent> {
  public deserialize(_message: Amqp1Dot0Message): undefined {
    return undefined;
  }

  public async handle(_event: UsersCreatedEvent): Promise<void> {}
}
