import { beforeAll, describe, expect, it } from 'vitest';

import { type Cart, type CartItemIssue } from '@pimiento/backend-http';

import { CartFixtures } from '../../carts/fixtures/CartFixtures.ts';
import { canEveryItemBeBought } from './canEveryItemBeBought.ts';

function buildCartWithItemIssue(issue: CartItemIssue): Cart {
  return {
    ...CartFixtures.any,
    items: [CartFixtures.anyItem, { ...CartFixtures.anyItem, issues: [issue] }],
  };
}

describe(canEveryItemBeBought, () => {
  describe.each<[string, Cart, boolean]>([
    [
      'an item without a shipping method',
      buildCartWithItemIssue('shipping-method-missing'),
      true,
    ],
    [
      'an item without a price',
      buildCartWithItemIssue('price-not-found'),
      false,
    ],
    [
      'an item that is not published',
      buildCartWithItemIssue('product-not-published'),
      false,
    ],
    [
      'an item that was deleted',
      buildCartWithItemIssue('product-variant-not-found'),
      false,
    ],
    [
      'an item that nothing can send',
      buildCartWithItemIssue('shipping-profile-not-found'),
      false,
    ],
    [
      'a country that the store no longer serves',
      { ...CartFixtures.any, issues: ['country-not-served'] },
      false,
    ],
  ])('having %s', (_: string, cartFixture: Cart, expectedResult: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = canEveryItemBeBought(cartFixture);
      });

      it(`should return ${String(expectedResult)}`, () => {
        expect(result).toBe(expectedResult);
      });
    });
  });
});
