import { beforeAll, describe, expect, it } from 'vitest';

import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { type CartAdditionFailureCode } from '../models/CartAdditionFailureCode.ts';
import { buildChosenProductHref } from './buildChosenProductHref.ts';
import { buildPendingCartItemHref } from './buildPendingCartItemHref.ts';

describe(buildPendingCartItemHref, () => {
  describe.each<[string, CartAdditionFailureCode | undefined, boolean, string]>(
    [
      [
        'a question',
        undefined,
        false,
        buildChosenProductHref(CartFixtures.anyPendingItem, [
          'item-no-longer-waiting',
        ]),
      ],
      [
        'a failure',
        'cart-limit-reached',
        false,
        buildChosenProductHref(CartFixtures.anyPendingItem, [
          'item-no-longer-waiting',
          'cart-limit-reached',
        ]),
      ],
      [
        'a question about a product that is gone',
        undefined,
        true,
        '/cart?addition=item-no-longer-waiting&addition=product-variant-not-found',
      ],
      [
        'a failure of a product that is gone',
        'service-unavailable',
        true,
        '/cart?addition=item-no-longer-waiting&addition=product-variant-not-found',
      ],
      [
        'an addition in doubt of a product that is gone',
        'addition-in-doubt',
        true,
        '/cart?addition=item-no-longer-waiting&addition=addition-in-doubt',
      ],
    ],
  )(
    'having %s',
    (
      _: string,
      failureCodeFixture: CartAdditionFailureCode | undefined,
      isProductGoneFixture: boolean,
      expectedResult: string,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildPendingCartItemHref({
            earlierFailureCodes: ['item-no-longer-waiting'],
            failureCode: failureCodeFixture,
            isProductGone: isProductGoneFixture,
            pendingCartItem: CartFixtures.anyPendingItem,
          });
        });

        it('should return the address of a page that can say it, and what happened before', () => {
          expect(result).toBe(expectedResult);
        });
      });
    },
  );
});
