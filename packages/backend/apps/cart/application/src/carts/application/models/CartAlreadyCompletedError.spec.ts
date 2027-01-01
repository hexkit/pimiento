import { beforeAll, describe, expect, it } from 'vitest';

import { CartAlreadyCompletedError } from './CartAlreadyCompletedError.js';

describe(CartAlreadyCompletedError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a CartAlreadyCompletedError', new CartAlreadyCompletedError(), true],
      [
        'an object marked by another copy of CartAlreadyCompletedError',
        {
          [Symbol.for(
            '@pimiento/backend-cart-application/isCartAlreadyCompletedError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'CartAlreadyCompletedError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = CartAlreadyCompletedError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
