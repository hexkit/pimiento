import { describe, expect, it } from 'vitest';

import { type Amqp1Dot0Serializer } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';

import {
  TAX_CLASSES_CREATED_ADDRESS,
  TAX_CLASSES_CREATED_SUBJECT,
  TAX_CLASSES_DELETED_ADDRESS,
  TAX_CLASSES_DELETED_SUBJECT,
} from './taxClassesEvents.js';
import { taxClassesEventsSerializers } from './taxClassesEventsSerializers.js';

describe('tax classes events serializers', () => {
  it('should hold one serializer per tax classes events address', () => {
    expect([...taxClassesEventsSerializers.keys()]).toStrictEqual([
      TAX_CLASSES_CREATED_ADDRESS,
      TAX_CLASSES_DELETED_ADDRESS,
    ]);
  });

  describe.each<[string, string]>([
    [TAX_CLASSES_CREATED_ADDRESS, TAX_CLASSES_CREATED_SUBJECT],
    [TAX_CLASSES_DELETED_ADDRESS, TAX_CLASSES_DELETED_SUBJECT],
  ])('having the address %s', (address: string, subject: string) => {
    it(`should serialize with the subject ${subject}`, () => {
      const serializer: Amqp1Dot0Serializer | undefined =
        taxClassesEventsSerializers.get(address);

      expect(serializer?.serialize({ ids: [] }).properties?.subject).toBe(
        subject,
      );
    });
  });
});
