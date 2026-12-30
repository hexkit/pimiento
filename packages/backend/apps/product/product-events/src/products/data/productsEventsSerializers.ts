import { type Amqp1Dot0Serializer } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';
import { buildSubjectJsonSerializer } from '@pimiento/backend-amqp';

import {
  PRODUCTS_CREATED_ADDRESS,
  PRODUCTS_CREATED_SUBJECT,
  PRODUCTS_DELETED_ADDRESS,
  PRODUCTS_DELETED_SUBJECT,
  PRODUCTS_UPDATED_ADDRESS,
  PRODUCTS_UPDATED_SUBJECT,
} from './productsEvents.js';

export const productsEventsSerializers: ReadonlyMap<
  string,
  Amqp1Dot0Serializer
> = new Map([
  [
    PRODUCTS_CREATED_ADDRESS,
    buildSubjectJsonSerializer(PRODUCTS_CREATED_SUBJECT),
  ],
  [
    PRODUCTS_DELETED_ADDRESS,
    buildSubjectJsonSerializer(PRODUCTS_DELETED_SUBJECT),
  ],
  [
    PRODUCTS_UPDATED_ADDRESS,
    buildSubjectJsonSerializer(PRODUCTS_UPDATED_SUBJECT),
  ],
]);
