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
import { StoreEntityRefInputPort } from '@pimiento/backend-fulfillment-application';
import {
  parseStoresEventBody,
  STORES_DELETED_SUBJECT,
  type StoresEventBody,
} from '@pimiento/backend-store-store-events';
import { inject, injectable } from 'inversify';

import { FULFILLMENT_STORES_EVENTS_QUEUE_ADDRESS } from '../data/fulfillmentStoresEventsQueueAddress.js';
import { StoresDeletedMessage } from '../models/StoresDeletedMessage.js';

@EventHandler({
  event: StoresDeletedMessage,
  transports: [
    new Amqp1Dot0TransportDeclaration({
      address: FULFILLMENT_STORES_EVENTS_QUEUE_ADDRESS,
      connectionIdentifier: amqpConnectionIdentifier,
    }),
  ],
})
@injectable()
export class StoresDeletedAmqpHandler
  implements
    Amqp1Dot0MessageHandler<StoresDeletedMessage>,
    CqrsEventHandler<StoresDeletedMessage>
{
  readonly #storeEntityRefInputPort: StoreEntityRefInputPort;

  constructor(
    @inject(StoreEntityRefInputPort)
    storeEntityRefInputPort: StoreEntityRefInputPort,
  ) {
    this.#storeEntityRefInputPort = storeEntityRefInputPort;
  }

  public deserialize(
    message: Amqp1Dot0Message,
  ): StoresDeletedMessage | undefined {
    if (message.properties?.subject !== STORES_DELETED_SUBJECT) {
      return undefined;
    }

    const body: StoresEventBody | undefined = parseStoresEventBody(message);

    return body === undefined ? undefined : new StoresDeletedMessage(body.ids);
  }

  public async handle(message: StoresDeletedMessage): Promise<void> {
    await this.#storeEntityRefInputPort.removeMany(message.ids);
  }
}
