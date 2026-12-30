import 'reflect-metadata';

import { Event } from '@inversifyjs/framework-cqrs';
import { Amqp1Dot0TransportDeclaration } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';
import { amqpConnectionIdentifier } from '@pimiento/backend-amqp';
import {
  PRODUCTS_DELETED_ADDRESS,
  PRODUCTS_DELETED_SUBJECT,
} from '@pimiento/backend-product-events';

@Event({
  identifier: PRODUCTS_DELETED_SUBJECT,
  transports: [
    new Amqp1Dot0TransportDeclaration({
      address: PRODUCTS_DELETED_ADDRESS,
      connectionIdentifier: amqpConnectionIdentifier,
    }),
  ],
})
export class ProductsDeletedEvent {
  public readonly ids: readonly string[];

  constructor(ids: readonly string[]) {
    this.ids = [...ids];
  }
}
