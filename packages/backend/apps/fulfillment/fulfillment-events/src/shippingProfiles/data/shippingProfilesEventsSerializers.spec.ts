import { describe, expect, it } from 'vitest';

import { type Amqp1Dot0Serializer } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';

import {
  SHIPPING_PROFILES_CREATED_ADDRESS,
  SHIPPING_PROFILES_CREATED_SUBJECT,
  SHIPPING_PROFILES_DELETED_ADDRESS,
  SHIPPING_PROFILES_DELETED_SUBJECT,
} from './shippingProfilesEvents.js';
import { shippingProfilesEventsSerializers } from './shippingProfilesEventsSerializers.js';

describe('shipping profiles events serializers', () => {
  it('should hold one serializer per shipping profiles events address', () => {
    expect([...shippingProfilesEventsSerializers.keys()]).toStrictEqual([
      SHIPPING_PROFILES_CREATED_ADDRESS,
      SHIPPING_PROFILES_DELETED_ADDRESS,
    ]);
  });

  describe.each<[string, string]>([
    [SHIPPING_PROFILES_CREATED_ADDRESS, SHIPPING_PROFILES_CREATED_SUBJECT],
    [SHIPPING_PROFILES_DELETED_ADDRESS, SHIPPING_PROFILES_DELETED_SUBJECT],
  ])('having the address %s', (address: string, subject: string) => {
    it(`should serialize with the subject ${subject}`, () => {
      const serializer: Amqp1Dot0Serializer | undefined =
        shippingProfilesEventsSerializers.get(address);

      expect(serializer?.serialize({ ids: [] }).properties?.subject).toBe(
        subject,
      );
    });
  });
});
