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
  STORES_CREATED_SUBJECT,
  type StoresEventBody,
} from '@pimiento/backend-store-store-events';
import { inject, injectable } from 'inversify';

import { FULFILLMENT_STORES_EVENTS_QUEUE_ADDRESS } from '../data/fulfillmentStoresEventsQueueAddress.js';
import { StoresCreatedMessage } from '../models/StoresCreatedMessage.js';

@EventHandler({
  event: StoresCreatedMessage,
  transports: [
    new Amqp1Dot0TransportDeclaration({
      address: FULFILLMENT_STORES_EVENTS_QUEUE_ADDRESS,
      connectionIdentifier: amqpConnectionIdentifier,
    }),
  ],
})
@injectable()
export class StoresCreatedAmqpHandler
  implements
    Amqp1Dot0MessageHandler<StoresCreatedMessage>,
    CqrsEventHandler<StoresCreatedMessage>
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
  ): StoresCreatedMessage | undefined {
    if (message.properties?.subject !== STORES_CREATED_SUBJECT) {
      return undefined;
    }

    const body: StoresEventBody | undefined = parseStoresEventBody(message);

    return body === undefined ? undefined : new StoresCreatedMessage(body.ids);
  }

  public async handle(message: StoresCreatedMessage): Promise<void> {
    await this.#storeEntityRefInputPort.addMany(message.ids);
  }
}
