import { beforeAll, describe, expect, it } from 'vitest';

import { ProductNotFoundError } from './ProductNotFoundError.js';

describe(ProductNotFoundError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a ProductNotFoundError', new ProductNotFoundError(), true],
      [
        'an object marked by another copy of ProductNotFoundError',
        {
          [Symbol.for(
            '@pimiento/backend-product-application/isProductNotFoundError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ProductNotFoundError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ProductNotFoundError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
