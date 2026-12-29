import 'reflect-metadata';

import { Event } from '@inversifyjs/framework-cqrs';
import { Amqp1Dot0TransportDeclaration } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';
import { amqpConnectionIdentifier } from '@pimiento/backend-amqp';
import {
  TAX_CLASSES_DELETED_ADDRESS,
  TAX_CLASSES_DELETED_SUBJECT,
} from '@pimiento/backend-tax-events';

@Event({
  identifier: TAX_CLASSES_DELETED_SUBJECT,
  transports: [
    new Amqp1Dot0TransportDeclaration({
      address: TAX_CLASSES_DELETED_ADDRESS,
      connectionIdentifier: amqpConnectionIdentifier,
    }),
  ],
})
export class TaxClassesDeletedEvent {
  public readonly ids: readonly string[];

  constructor(ids: readonly string[]) {
    this.ids = [...ids];
  }
}
