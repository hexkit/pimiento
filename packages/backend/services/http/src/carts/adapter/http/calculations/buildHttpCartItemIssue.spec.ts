import { beforeAll, describe, expect, it } from 'vitest';

import { CartItemIssue } from '@pimiento/backend-cart-grpc';
import { type CartItemIssue as HttpCartItemIssue } from '@pimiento/backend-http';

import { buildHttpCartItemIssue } from './buildHttpCartItemIssue.js';

describe(buildHttpCartItemIssue, () => {
  describe.each<[HttpCartItemIssue, CartItemIssue]>([
    ['price-not-found', CartItemIssue.CART_ITEM_ISSUE_PRICE_NOT_FOUND],
    [
      'product-not-published',
      CartItemIssue.CART_ITEM_ISSUE_PRODUCT_NOT_PUBLISHED,
    ],
    [
      'product-variant-not-found',
      CartItemIssue.CART_ITEM_ISSUE_PRODUCT_VARIANT_NOT_FOUND,
    ],
    [
      'shipping-method-missing',
      CartItemIssue.CART_ITEM_ISSUE_SHIPPING_METHOD_MISSING,
    ],
    [
      'shipping-profile-not-found',
      CartItemIssue.CART_ITEM_ISSUE_SHIPPING_PROFILE_NOT_FOUND,
    ],
  ])(
    'having the issue %s',
    (expected: HttpCartItemIssue, issueFixture: CartItemIssue) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildHttpCartItemIssue(issueFixture);
        });

        it(`should return ${expected}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );

  describe.each<[string, CartItemIssue]>([
    ['an unspecified issue', CartItemIssue.CART_ITEM_ISSUE_UNSPECIFIED],
    ['an unrecognized issue', CartItemIssue.UNRECOGNIZED],
  ])('having %s', (_: string, issueFixture: CartItemIssue) => {
    describe('when called', () => {
      let thrown: unknown;

      beforeAll(() => {
        try {
          buildHttpCartItemIssue(issueFixture);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      it('should throw an error', () => {
        expect(thrown).toStrictEqual(
          new Error(
            `The cart service answered with the cart item issue ${issueFixture}`,
          ),
        );
      });
    });
  });
});
