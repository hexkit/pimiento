import { beforeAll, describe, expect, it } from 'vitest';

import { type CartCountryQuestion } from '../models/CartCountryQuestion.ts';
import { describeCartCountryQuestion } from './describeCartCountryQuestion.ts';

describe(describeCartCountryQuestion, () => {
  describe.each<[string, CartCountryQuestion, string]>([
    [
      'a cart without an address',
      { cartCountryCode: 'PT', isShippingAddressRemoved: false },
      'Your cart in this store is for Portugal, and you chose at the prices of Spain. If you change the country of the cart, the prices of what it has can change.',
    ],
    [
      'a cart with an address',
      { cartCountryCode: 'PT', isShippingAddressRemoved: true },
      'Your cart in this store is for Portugal, and you chose at the prices of Spain. If you change the country of the cart, the prices of what it has can change. Its shipping address will be removed.',
    ],
  ])(
    'having %s',
    (
      _: string,
      questionFixture: CartCountryQuestion,
      expectedResult: string,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = describeCartCountryQuestion(questionFixture, 'ES');
        });

        it('should return what the change does', () => {
          expect(result).toBe(expectedResult);
        });
      });
    },
  );
});
