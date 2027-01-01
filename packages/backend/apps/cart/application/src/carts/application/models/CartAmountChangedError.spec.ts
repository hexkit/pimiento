import { beforeAll, describe, expect, it } from 'vitest';

import { CartAmountChangedError } from './CartAmountChangedError.js';

describe(CartAmountChangedError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a CartAmountChangedError', new CartAmountChangedError(), true],
      [
        'an object marked by another copy of CartAmountChangedError',
        {
          [Symbol.for(
            '@pimiento/backend-cart-application/isCartAmountChangedError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'CartAmountChangedError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = CartAmountChangedError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
