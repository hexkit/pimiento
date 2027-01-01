import { beforeAll, describe, expect, it } from 'vitest';

import { CartShippingMethodIssue } from '@pimiento/backend-cart-grpc';
import { type CartShippingMethodIssue as HttpCartShippingMethodIssue } from '@pimiento/backend-http';

import { buildHttpCartShippingMethodIssue } from './buildHttpCartShippingMethodIssue.js';

describe(buildHttpCartShippingMethodIssue, () => {
  describe.each<[HttpCartShippingMethodIssue, CartShippingMethodIssue]>([
    [
      'price-not-found',
      CartShippingMethodIssue.CART_SHIPPING_METHOD_ISSUE_PRICE_NOT_FOUND,
    ],
    [
      'shipping-address-not-covered',
      CartShippingMethodIssue.CART_SHIPPING_METHOD_ISSUE_SHIPPING_ADDRESS_NOT_COVERED,
    ],
    [
      'shipping-option-not-found',
      CartShippingMethodIssue.CART_SHIPPING_METHOD_ISSUE_SHIPPING_OPTION_NOT_FOUND,
    ],
    [
      'shipping-profile-not-used',
      CartShippingMethodIssue.CART_SHIPPING_METHOD_ISSUE_SHIPPING_PROFILE_NOT_USED,
    ],
  ])(
    'having the issue %s',
    (
      expected: HttpCartShippingMethodIssue,
      issueFixture: CartShippingMethodIssue,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildHttpCartShippingMethodIssue(issueFixture);
        });

        it(`should return ${expected}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );

  describe.each<[string, CartShippingMethodIssue]>([
    [
      'an unspecified issue',
      CartShippingMethodIssue.CART_SHIPPING_METHOD_ISSUE_UNSPECIFIED,
    ],
    ['an unrecognized issue', CartShippingMethodIssue.UNRECOGNIZED],
  ])('having %s', (_: string, issueFixture: CartShippingMethodIssue) => {
    describe('when called', () => {
      let thrown: unknown;

      beforeAll(() => {
        try {
          buildHttpCartShippingMethodIssue(issueFixture);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      it('should throw an error', () => {
        expect(thrown).toStrictEqual(
          new Error(
            `The cart service answered with the cart shipping method issue ${issueFixture}`,
          ),
        );
      });
    });
  });
});
