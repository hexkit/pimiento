import { type Amqp1Dot0Serializer } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';
import { buildSubjectJsonSerializer } from '@pimiento/backend-amqp';

import {
  USERS_CREATED_ADDRESS,
  USERS_CREATED_SUBJECT,
  USERS_DELETED_ADDRESS,
  USERS_DELETED_SUBJECT,
} from './usersEvents.js';

export const usersEventsSerializers: ReadonlyMap<string, Amqp1Dot0Serializer> =
  new Map([
    [USERS_CREATED_ADDRESS, buildSubjectJsonSerializer(USERS_CREATED_SUBJECT)],
    [USERS_DELETED_ADDRESS, buildSubjectJsonSerializer(USERS_DELETED_SUBJECT)],
  ]);
