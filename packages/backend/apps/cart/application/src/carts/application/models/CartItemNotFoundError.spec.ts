import { beforeAll, describe, expect, it } from 'vitest';

import { CartItemNotFoundError } from './CartItemNotFoundError.js';

describe(CartItemNotFoundError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a CartItemNotFoundError', new CartItemNotFoundError(), true],
      [
        'an object marked by another copy of CartItemNotFoundError',
        {
          [Symbol.for(
            '@pimiento/backend-cart-application/isCartItemNotFoundError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'CartItemNotFoundError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = CartItemNotFoundError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
