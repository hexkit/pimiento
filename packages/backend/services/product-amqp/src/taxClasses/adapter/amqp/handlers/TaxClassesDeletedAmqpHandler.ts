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
  TAX_CLASSES_DELETED_SUBJECT,
  type TaxClassesEventBody,
} from '@pimiento/backend-tax-events';
import { inject, injectable } from 'inversify';

import { PRODUCT_TAX_CLASSES_EVENTS_QUEUE_ADDRESS } from '../data/productTaxClassesEventsQueueAddress.js';
import { TaxClassesDeletedMessage } from '../models/TaxClassesDeletedMessage.js';

@EventHandler({
  event: TaxClassesDeletedMessage,
  transports: [
    new Amqp1Dot0TransportDeclaration({
      address: PRODUCT_TAX_CLASSES_EVENTS_QUEUE_ADDRESS,
      connectionIdentifier: amqpConnectionIdentifier,
    }),
  ],
})
@injectable()
export class TaxClassesDeletedAmqpHandler
  implements
    Amqp1Dot0MessageHandler<TaxClassesDeletedMessage>,
    CqrsEventHandler<TaxClassesDeletedMessage>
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
  ): TaxClassesDeletedMessage | undefined {
    if (message.properties?.subject !== TAX_CLASSES_DELETED_SUBJECT) {
      return undefined;
    }

    const body: TaxClassesEventBody | undefined =
      parseTaxClassesEventBody(message);

    return body === undefined
      ? undefined
      : new TaxClassesDeletedMessage(body.ids);
  }

  public async handle(message: TaxClassesDeletedMessage): Promise<void> {
    await this.#taxClassEntityRefInputPort.removeMany(message.ids);
  }
}
