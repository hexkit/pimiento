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
import { TaxClassEntityRefInputPort } from '@pimiento/backend-product-application';
import {
  parseTaxClassesEventBody,
  TAX_CLASSES_CREATED_SUBJECT,
  type TaxClassesEventBody,
} from '@pimiento/backend-tax-events';
import { inject, injectable } from 'inversify';

import { PRODUCT_TAX_CLASSES_EVENTS_QUEUE_ADDRESS } from '../data/productTaxClassesEventsQueueAddress.js';
import { TaxClassesCreatedMessage } from '../models/TaxClassesCreatedMessage.js';

@EventHandler({
  event: TaxClassesCreatedMessage,
  transports: [
    new Amqp1Dot0TransportDeclaration({
      address: PRODUCT_TAX_CLASSES_EVENTS_QUEUE_ADDRESS,
      connectionIdentifier: amqpConnectionIdentifier,
    }),
  ],
})
@injectable()
export class TaxClassesCreatedAmqpHandler
  implements
    Amqp1Dot0MessageHandler<TaxClassesCreatedMessage>,
    CqrsEventHandler<TaxClassesCreatedMessage>
{
  readonly #taxClassEntityRefInputPort: TaxClassEntityRefInputPort;

  constructor(
    @inject(TaxClassEntityRefInputPort)
    taxClassEntityRefInputPort: TaxClassEntityRefInputPort,
  ) {
    this.#taxClassEntityRefInputPort = taxClassEntityRefInputPort;
  }

  public deserialize(
    message: Amqp1Dot0Message,
  ): TaxClassesCreatedMessage | undefined {
    if (message.properties?.subject !== TAX_CLASSES_CREATED_SUBJECT) {
      return undefined;
    }

    const body: TaxClassesEventBody | undefined =
      parseTaxClassesEventBody(message);

    return body === undefined
      ? undefined
      : new TaxClassesCreatedMessage(body.ids);
  }

  public async handle(message: TaxClassesCreatedMessage): Promise<void> {
    await this.#taxClassEntityRefInputPort.addMany(message.ids);
  }
}
