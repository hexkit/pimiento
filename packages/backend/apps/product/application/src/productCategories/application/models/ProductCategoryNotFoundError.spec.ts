import { beforeAll, describe, expect, it } from 'vitest';

import { ProductCategoryNotFoundError } from './ProductCategoryNotFoundError.js';

describe(ProductCategoryNotFoundError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a ProductCategoryNotFoundError',
        new ProductCategoryNotFoundError(),
        true,
      ],
      [
        'an object marked by another copy of ProductCategoryNotFoundError',
        {
          [Symbol.for(
            '@pimiento/backend-product-application/isProductCategoryNotFoundError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ProductCategoryNotFoundError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ProductCategoryNotFoundError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
