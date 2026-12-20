import { type Amqp1Dot0Serializer } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';
import { buildSubjectJsonSerializer } from '@pimiento/backend-amqp';

import {
  STORES_CREATED_ADDRESS,
  STORES_CREATED_SUBJECT,
  STORES_DELETED_ADDRESS,
  STORES_DELETED_SUBJECT,
} from './storesEvents.js';

export const storesEventsSerializers: ReadonlyMap<string, Amqp1Dot0Serializer> =
  new Map([
    [
      STORES_CREATED_ADDRESS,
      buildSubjectJsonSerializer(STORES_CREATED_SUBJECT),
    ],
    [
      STORES_DELETED_ADDRESS,
      buildSubjectJsonSerializer(STORES_DELETED_SUBJECT),
    ],
  ]);
