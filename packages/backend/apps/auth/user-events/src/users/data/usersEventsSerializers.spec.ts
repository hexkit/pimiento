import { describe, expect, it } from 'vitest';

import { type Amqp1Dot0Serializer } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';

import {
  USERS_CREATED_ADDRESS,
  USERS_CREATED_SUBJECT,
  USERS_DELETED_ADDRESS,
  USERS_DELETED_SUBJECT,
} from './usersEvents.js';
import { usersEventsSerializers } from './usersEventsSerializers.js';

describe('users events serializers', () => {
  it('should hold one serializer per users event address', () => {
    expect([...usersEventsSerializers.keys()]).toStrictEqual([
      USERS_CREATED_ADDRESS,
      USERS_DELETED_ADDRESS,
    ]);
  });

  describe.each<[string, string]>([
    [USERS_CREATED_ADDRESS, USERS_CREATED_SUBJECT],
    [USERS_DELETED_ADDRESS, USERS_DELETED_SUBJECT],
  ])('having the address %s', (address: string, subject: string) => {
    it(`should serialize with the subject ${subject}`, () => {
      const serializer: Amqp1Dot0Serializer | undefined =
        usersEventsSerializers.get(address);

      expect(serializer?.serialize({ ids: [] }).properties?.subject).toBe(
        subject,
      );
    });
  });
});
