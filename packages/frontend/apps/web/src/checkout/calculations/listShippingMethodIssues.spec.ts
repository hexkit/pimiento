import { beforeAll, describe, expect, it } from 'vitest';

import { type CartShippingMethodIssue } from '@pimiento/backend-http';

import { CheckoutFixtures } from '../fixtures/CheckoutFixtures.ts';
import { listShippingMethodIssues } from './listShippingMethodIssues.ts';

describe(listShippingMethodIssues, () => {
  describe.each<[string, CartShippingMethodIssue[], string[]]>([
    ['no issue', [], []],
    [
      'no price',
      ['price-not-found'],
      ['It has no price in the currency of your cart. Choose another one.'],
    ],
    [
      'an address that it does not reach',
      ['shipping-address-not-covered', 'price-not-found'],
      ['It does not reach this address. Choose another one.'],
    ],
    [
      'an option that was deleted',
      ['shipping-option-not-found'],
      ['The store no longer offers it. Choose another one.'],
    ],
    [
      'no item that needs it, and another issue',
      ['shipping-option-not-found', 'shipping-profile-not-used'],
      ['No item needs it any more. It is removed when you continue.'],
    ],
  ])(
    'having a shipping method with %s',
    (
      _: string,
      issuesFixture: CartShippingMethodIssue[],
      expectedMessages: string[],
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = listShippingMethodIssues({
            ...CheckoutFixtures.cartWithDelivery,
            shippingMethods: [
              {
                ...CheckoutFixtures.standardShippingMethod,
                issues: issuesFixture,
              },
            ],
          });
        });

        it('should return one sentence about it at most', () => {
          expect(result).toStrictEqual(
            expectedMessages.map((message: string) => ({
              message,
              place: 'delivery',
              subject: 'Standard',
            })),
          );
        });
      });
    },
  );
});
