import { beforeAll, describe, expect, it } from 'vitest';

import { CartLimitReachedError } from './CartLimitReachedError.js';

describe(CartLimitReachedError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a CartLimitReachedError', new CartLimitReachedError(), true],
      [
        'an object marked by another copy of CartLimitReachedError',
        {
          [Symbol.for(
            '@pimiento/backend-cart-application/isCartLimitReachedError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'CartLimitReachedError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = CartLimitReachedError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
