import { beforeAll, describe, expect, it } from 'vitest';

import { type CartIssue } from '@pimiento/backend-http';

import { describeCartIssue } from './describeCartIssue.ts';

describe(describeCartIssue, () => {
  describe.each<[CartIssue, string | undefined]>([
    [
      'amount-too-large',
      'The sum of this cart is too large. Lower a quantity.',
    ],
    [
      'country-not-served',
      'This store no longer delivers to Portugal. Change the country of the cart.',
    ],
    ['no-items', 'This cart is empty.'],
    ['shipping-address-missing', undefined],
    ['address-incomplete', undefined],
    ['taxes-unknown', undefined],
  ])(
    'having %s',
    (issueFixture: CartIssue, expectedResult: string | undefined) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = describeCartIssue(issueFixture, 'PT');
        });

        it('should return the sentence', () => {
          expect(result).toBe(expectedResult);
        });
      });
    },
  );
});
