import { describe, expect, it } from 'vitest';

import { type Amqp1Dot0Serializer } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';

import {
  PRODUCTS_CREATED_ADDRESS,
  PRODUCTS_CREATED_SUBJECT,
  PRODUCTS_DELETED_ADDRESS,
  PRODUCTS_DELETED_SUBJECT,
  PRODUCTS_UPDATED_ADDRESS,
  PRODUCTS_UPDATED_SUBJECT,
} from './productsEvents.js';
import { productsEventsSerializers } from './productsEventsSerializers.js';

describe('products events serializers', () => {
  it('should hold one serializer per products events address', () => {
    expect([...productsEventsSerializers.keys()]).toStrictEqual([
      PRODUCTS_CREATED_ADDRESS,
      PRODUCTS_DELETED_ADDRESS,
      PRODUCTS_UPDATED_ADDRESS,
    ]);
  });

  describe.each<[string, string]>([
    [PRODUCTS_CREATED_ADDRESS, PRODUCTS_CREATED_SUBJECT],
    [PRODUCTS_DELETED_ADDRESS, PRODUCTS_DELETED_SUBJECT],
    [PRODUCTS_UPDATED_ADDRESS, PRODUCTS_UPDATED_SUBJECT],
  ])('having the address %s', (address: string, subject: string) => {
    it(`should serialize with the subject ${subject}`, () => {
      const serializer: Amqp1Dot0Serializer | undefined =
        productsEventsSerializers.get(address);

      expect(serializer?.serialize({ ids: [] }).properties?.subject).toBe(
        subject,
      );
    });
  });
});
