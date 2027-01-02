import { beforeAll, describe, expect, it } from 'vitest';

import { CartCountryChangedError } from './CartCountryChangedError.js';

describe(CartCountryChangedError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a CartCountryChangedError', new CartCountryChangedError(), true],
      [
        'an object marked by another copy of CartCountryChangedError',
        {
          [Symbol.for(
            '@pimiento/backend-cart-application/isCartCountryChangedError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'CartCountryChangedError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = CartCountryChangedError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
