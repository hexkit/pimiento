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
  parseShippingProfilesEventBody,
  SHIPPING_PROFILES_DELETED_SUBJECT,
  type ShippingProfilesEventBody,
} from '@pimiento/backend-fulfillment-events';
import { ShippingProfileEntityRefInputPort } from '@pimiento/backend-product-application';
import { inject, injectable } from 'inversify';

import { PRODUCT_SHIPPING_PROFILES_EVENTS_QUEUE_ADDRESS } from '../data/productShippingProfilesEventsQueueAddress.js';
import { ShippingProfilesDeletedMessage } from '../models/ShippingProfilesDeletedMessage.js';

@EventHandler({
  event: ShippingProfilesDeletedMessage,
  transports: [
    new Amqp1Dot0TransportDeclaration({
      address: PRODUCT_SHIPPING_PROFILES_EVENTS_QUEUE_ADDRESS,
      connectionIdentifier: amqpConnectionIdentifier,
    }),
  ],
})
@injectable()
export class ShippingProfilesDeletedAmqpHandler
  implements
    Amqp1Dot0MessageHandler<ShippingProfilesDeletedMessage>,
    CqrsEventHandler<ShippingProfilesDeletedMessage>
{
  readonly #shippingProfileEntityRefInputPort: ShippingProfileEntityRefInputPort;

  constructor(
    @inject(ShippingProfileEntityRefInputPort)
    shippingProfileEntityRefInputPort: ShippingProfileEntityRefInputPort,
  ) {
    this.#shippingProfileEntityRefInputPort = shippingProfileEntityRefInputPort;
  }

  public deserialize(
    message: Amqp1Dot0Message,
  ): ShippingProfilesDeletedMessage | undefined {
    if (message.properties?.subject !== SHIPPING_PROFILES_DELETED_SUBJECT) {
      return undefined;
    }

    const body: ShippingProfilesEventBody | undefined =
      parseShippingProfilesEventBody(message);

    return body === undefined
      ? undefined
      : new ShippingProfilesDeletedMessage(body.ids);
  }

  public async handle(message: ShippingProfilesDeletedMessage): Promise<void> {
    await this.#shippingProfileEntityRefInputPort.removeMany(message.ids);
  }
}
