import { beforeAll, describe, expect, it } from 'vitest';

import { CartCountryMismatchError } from './CartCountryMismatchError.js';

describe(CartCountryMismatchError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a CartCountryMismatchError', new CartCountryMismatchError(), true],
      [
        'an object marked by another copy of CartCountryMismatchError',
        {
          [Symbol.for(
            '@pimiento/backend-cart-application/isCartCountryMismatchError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'CartCountryMismatchError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = CartCountryMismatchError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
