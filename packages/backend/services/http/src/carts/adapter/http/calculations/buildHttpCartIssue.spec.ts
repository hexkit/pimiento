import { beforeAll, describe, expect, it } from 'vitest';

import { CartIssue } from '@pimiento/backend-cart-grpc';
import { type CartIssue as HttpCartIssue } from '@pimiento/backend-http';

import { buildHttpCartIssue } from './buildHttpCartIssue.js';

describe(buildHttpCartIssue, () => {
  describe.each<[HttpCartIssue, CartIssue]>([
    ['address-incomplete', CartIssue.CART_ISSUE_ADDRESS_INCOMPLETE],
    ['amount-too-large', CartIssue.CART_ISSUE_AMOUNT_TOO_LARGE],
    ['country-not-served', CartIssue.CART_ISSUE_COUNTRY_NOT_SERVED],
    ['no-items', CartIssue.CART_ISSUE_NO_ITEMS],
    ['shipping-address-missing', CartIssue.CART_ISSUE_SHIPPING_ADDRESS_MISSING],
    ['taxes-unknown', CartIssue.CART_ISSUE_TAXES_UNKNOWN],
  ])(
    'having the issue %s',
    (expected: HttpCartIssue, issueFixture: CartIssue) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildHttpCartIssue(issueFixture);
        });

        it(`should return ${expected}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );

  describe.each<[string, CartIssue]>([
    ['an unspecified issue', CartIssue.CART_ISSUE_UNSPECIFIED],
    ['an unrecognized issue', CartIssue.UNRECOGNIZED],
  ])('having %s', (_: string, issueFixture: CartIssue) => {
    describe('when called', () => {
      let thrown: unknown;

      beforeAll(() => {
        try {
          buildHttpCartIssue(issueFixture);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      it('should throw an error', () => {
        expect(thrown).toStrictEqual(
          new Error(
            `The cart service answered with the cart issue ${issueFixture}`,
          ),
        );
      });
    });
  });
});
