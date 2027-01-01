import { beforeAll, describe, expect, it } from 'vitest';

import { CartNotCompletableError } from './CartNotCompletableError.js';

describe(CartNotCompletableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a CartNotCompletableError', new CartNotCompletableError(), true],
      [
        'an object marked by another copy of CartNotCompletableError',
        {
          [Symbol.for(
            '@pimiento/backend-cart-application/isCartNotCompletableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'CartNotCompletableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = CartNotCompletableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
