import { beforeAll, describe, expect, it } from 'vitest';

import { CartAlreadyOpenError } from './CartAlreadyOpenError.js';

describe(CartAlreadyOpenError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a CartAlreadyOpenError', new CartAlreadyOpenError(), true],
      [
        'an object marked by another copy of CartAlreadyOpenError',
        {
          [Symbol.for(
            '@pimiento/backend-cart-application/isCartAlreadyOpenError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'CartAlreadyOpenError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = CartAlreadyOpenError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
