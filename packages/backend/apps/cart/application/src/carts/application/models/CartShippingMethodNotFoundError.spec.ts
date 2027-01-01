import { beforeAll, describe, expect, it } from 'vitest';

import { CartShippingMethodNotFoundError } from './CartShippingMethodNotFoundError.js';

describe(CartShippingMethodNotFoundError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a CartShippingMethodNotFoundError',
        new CartShippingMethodNotFoundError(),
        true,
      ],
      [
        'an object marked by another copy of CartShippingMethodNotFoundError',
        {
          [Symbol.for(
            '@pimiento/backend-cart-application/isCartShippingMethodNotFoundError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'CartShippingMethodNotFoundError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = CartShippingMethodNotFoundError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
