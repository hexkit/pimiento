import { beforeAll, describe, expect, it } from 'vitest';

import { type CartItemIssue } from '@pimiento/backend-http';

import { describeCartItemIssue } from './describeCartItemIssue.ts';

describe(describeCartItemIssue, () => {
  describe.each<[CartItemIssue, string | undefined]>([
    ['price-not-found', 'This has no price in the country of the cart.'],
    ['product-not-published', 'The store does not sell this now.'],
    ['product-variant-not-found', 'This is no longer sold.'],
    ['shipping-method-missing', undefined],
    ['shipping-profile-not-found', 'This cannot be sent yet.'],
  ])(
    'having %s',
    (issueFixture: CartItemIssue, expectedResult: string | undefined) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = describeCartItemIssue(issueFixture);
        });

        it('should return the sentence', () => {
          expect(result).toBe(expectedResult);
        });
      });
    },
  );
});
