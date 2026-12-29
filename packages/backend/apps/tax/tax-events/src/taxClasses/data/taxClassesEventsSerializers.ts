import { type Amqp1Dot0Serializer } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';
import { buildSubjectJsonSerializer } from '@pimiento/backend-amqp';

import {
  TAX_CLASSES_CREATED_ADDRESS,
  TAX_CLASSES_CREATED_SUBJECT,
  TAX_CLASSES_DELETED_ADDRESS,
  TAX_CLASSES_DELETED_SUBJECT,
} from './taxClassesEvents.js';

export const taxClassesEventsSerializers: ReadonlyMap<
  string,
  Amqp1Dot0Serializer
> = new Map([
  [
    TAX_CLASSES_CREATED_ADDRESS,
    buildSubjectJsonSerializer(TAX_CLASSES_CREATED_SUBJECT),
  ],
  [
    TAX_CLASSES_DELETED_ADDRESS,
    buildSubjectJsonSerializer(TAX_CLASSES_DELETED_SUBJECT),
  ],
]);
