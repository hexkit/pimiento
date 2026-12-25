import { beforeAll, describe, expect, it } from 'vitest';

import { ProductCategoryHasChildrenError } from './ProductCategoryHasChildrenError.js';

describe(ProductCategoryHasChildrenError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a ProductCategoryHasChildrenError',
        new ProductCategoryHasChildrenError(),
        true,
      ],
      [
        'an object marked by another copy of ProductCategoryHasChildrenError',
        {
          [Symbol.for(
            '@pimiento/backend-product-application/isProductCategoryHasChildrenError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ProductCategoryHasChildrenError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ProductCategoryHasChildrenError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
