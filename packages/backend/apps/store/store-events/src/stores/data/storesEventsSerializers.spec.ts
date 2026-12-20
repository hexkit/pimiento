import { describe, expect, it } from 'vitest';

import { type Amqp1Dot0Serializer } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';

import {
  STORES_CREATED_ADDRESS,
  STORES_CREATED_SUBJECT,
  STORES_DELETED_ADDRESS,
  STORES_DELETED_SUBJECT,
} from './storesEvents.js';
import { storesEventsSerializers } from './storesEventsSerializers.js';

describe('stores events serializers', () => {
  it('should hold one serializer per stores event address', () => {
    expect([...storesEventsSerializers.keys()]).toStrictEqual([
      STORES_CREATED_ADDRESS,
      STORES_DELETED_ADDRESS,
    ]);
  });

  describe.each<[string, string]>([
    [STORES_CREATED_ADDRESS, STORES_CREATED_SUBJECT],
    [STORES_DELETED_ADDRESS, STORES_DELETED_SUBJECT],
  ])('having the address %s', (address: string, subject: string) => {
    it(`should serialize with the subject ${subject}`, () => {
      const serializer: Amqp1Dot0Serializer | undefined =
        storesEventsSerializers.get(address);

      expect(serializer?.serialize({ ids: [] }).properties?.subject).toBe(
        subject,
      );
    });
  });
});
