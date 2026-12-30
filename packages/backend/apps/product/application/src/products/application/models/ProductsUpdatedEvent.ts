import 'reflect-metadata';

import { Event } from '@inversifyjs/framework-cqrs';
import { Amqp1Dot0TransportDeclaration } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';
import { amqpConnectionIdentifier } from '@pimiento/backend-amqp';
import {
  PRODUCTS_UPDATED_ADDRESS,
  PRODUCTS_UPDATED_SUBJECT,
} from '@pimiento/backend-product-events';

@Event({
  identifier: PRODUCTS_UPDATED_SUBJECT,
  transports: [
    new Amqp1Dot0TransportDeclaration({
      address: PRODUCTS_UPDATED_ADDRESS,
      connectionIdentifier: amqpConnectionIdentifier,
    }),
  ],
})
export class ProductsUpdatedEvent {
  public readonly ids: readonly string[];

  constructor(ids: readonly string[]) {
    this.ids = [...ids];
  }
}
