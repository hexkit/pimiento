import { beforeAll, describe, expect, it } from 'vitest';

import { type CartCountryAgreement } from '../models/CartCountryAgreement.ts';
import { type CartCountryQuestion } from '../models/CartCountryQuestion.ts';
import { buildCartCountryAgreement } from './buildCartCountryAgreement.ts';

describe(buildCartCountryAgreement, () => {
  describe.each<
    [string, CartCountryQuestion | undefined, CartCountryAgreement]
  >([
    ['no question', undefined, 'none'],
    [
      'a question about the country',
      { cartCountryCode: 'US', isShippingAddressRemoved: false },
      'country',
    ],
    [
      'a question about the country and the address',
      { cartCountryCode: 'US', isShippingAddressRemoved: true },
      'country-and-address',
    ],
  ])(
    'having %s',
    (
      _: string,
      questionFixture: CartCountryQuestion | undefined,
      expectedResult: CartCountryAgreement,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildCartCountryAgreement(questionFixture);
        });

        it('should return what a yes agrees to', () => {
          expect(result).toBe(expectedResult);
        });
      });
    },
  );
});
