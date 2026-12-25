import { type Amqp1Dot0Serializer } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';
import { buildSubjectJsonSerializer } from '@pimiento/backend-amqp';

import {
  SHIPPING_PROFILES_CREATED_ADDRESS,
  SHIPPING_PROFILES_CREATED_SUBJECT,
  SHIPPING_PROFILES_DELETED_ADDRESS,
  SHIPPING_PROFILES_DELETED_SUBJECT,
} from './shippingProfilesEvents.js';

export const shippingProfilesEventsSerializers: ReadonlyMap<
  string,
  Amqp1Dot0Serializer
> = new Map([
  [
    SHIPPING_PROFILES_CREATED_ADDRESS,
    buildSubjectJsonSerializer(SHIPPING_PROFILES_CREATED_SUBJECT),
  ],
  [
    SHIPPING_PROFILES_DELETED_ADDRESS,
    buildSubjectJsonSerializer(SHIPPING_PROFILES_DELETED_SUBJECT),
  ],
]);
