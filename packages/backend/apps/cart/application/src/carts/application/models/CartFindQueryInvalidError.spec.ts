import { beforeAll, describe, expect, it } from 'vitest';

import { CartFindQueryInvalidError } from './CartFindQueryInvalidError.js';

describe(CartFindQueryInvalidError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a CartFindQueryInvalidError', new CartFindQueryInvalidError(), true],
      [
        'an object marked by another copy of CartFindQueryInvalidError',
        {
          [Symbol.for(
            '@pimiento/backend-cart-application/isCartFindQueryInvalidError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'CartFindQueryInvalidError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = CartFindQueryInvalidError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
