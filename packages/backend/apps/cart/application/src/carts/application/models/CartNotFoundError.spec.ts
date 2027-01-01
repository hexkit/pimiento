import { beforeAll, describe, expect, it } from 'vitest';

import { CartNotFoundError } from './CartNotFoundError.js';

describe(CartNotFoundError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a CartNotFoundError', new CartNotFoundError(), true],
      [
        'an object marked by another copy of CartNotFoundError',
        {
          [Symbol.for(
            '@pimiento/backend-cart-application/isCartNotFoundError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'CartNotFoundError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = CartNotFoundError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
