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
import { IndexedProductSynchronizationInputPort } from '@pimiento/backend-product-application';
import {
  parseProductsEventBody,
  PRODUCTS_CREATED_SUBJECT,
  PRODUCTS_DELETED_SUBJECT,
  PRODUCTS_UPDATED_SUBJECT,
  type ProductsEventBody,
} from '@pimiento/backend-product-events';
import { inject, injectable } from 'inversify';

import { PRODUCT_PRODUCTS_EVENTS_QUEUE_ADDRESS } from '../data/productProductsEventsQueueAddress.js';
import { ProductsChangedMessage } from '../models/ProductsChangedMessage.js';

const PRODUCTS_CHANGED_SUBJECTS: ReadonlySet<string | undefined> = new Set([
  PRODUCTS_CREATED_SUBJECT,
  PRODUCTS_DELETED_SUBJECT,
  PRODUCTS_UPDATED_SUBJECT,
]);

@EventHandler({
  event: ProductsChangedMessage,
  transports: [
    new Amqp1Dot0TransportDeclaration({
      address: PRODUCT_PRODUCTS_EVENTS_QUEUE_ADDRESS,
      connectionIdentifier: amqpConnectionIdentifier,
    }),
  ],
})
@injectable()
export class ProductsChangedAmqpHandler
  implements
    Amqp1Dot0MessageHandler<ProductsChangedMessage>,
    CqrsEventHandler<ProductsChangedMessage>
{
  readonly #indexedProductSynchronizationInputPort: IndexedProductSynchronizationInputPort;

  constructor(
    @inject(IndexedProductSynchronizationInputPort)
    indexedProductSynchronizationInputPort: IndexedProductSynchronizationInputPort,
  ) {
    this.#indexedProductSynchronizationInputPort =
      indexedProductSynchronizationInputPort;
  }

  public deserialize(
    message: Amqp1Dot0Message,
  ): ProductsChangedMessage | undefined {
    if (!PRODUCTS_CHANGED_SUBJECTS.has(message.properties?.subject)) {
      return undefined;
    }

    const body: ProductsEventBody | undefined = parseProductsEventBody(message);

    return body === undefined
      ? undefined
      : new ProductsChangedMessage(body.ids);
  }

  public async handle(message: ProductsChangedMessage): Promise<void> {
    await this.#indexedProductSynchronizationInputPort.synchronizeMany(
      message.ids,
    );
  }
}
