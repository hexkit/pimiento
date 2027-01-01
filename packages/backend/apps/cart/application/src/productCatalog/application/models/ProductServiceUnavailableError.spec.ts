import { beforeAll, describe, expect, it } from 'vitest';

import { ProductServiceUnavailableError } from './ProductServiceUnavailableError.js';

describe(ProductServiceUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a ProductServiceUnavailableError',
        new ProductServiceUnavailableError(),
        true,
      ],
      [
        'an object marked by another copy of ProductServiceUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-cart-application/isProductServiceUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ProductServiceUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ProductServiceUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
