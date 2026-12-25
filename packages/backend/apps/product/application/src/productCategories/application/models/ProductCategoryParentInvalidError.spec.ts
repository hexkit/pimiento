import { beforeAll, describe, expect, it } from 'vitest';

import { ProductCategoryParentInvalidError } from './ProductCategoryParentInvalidError.js';

describe(ProductCategoryParentInvalidError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a ProductCategoryParentInvalidError',
        new ProductCategoryParentInvalidError(),
        true,
      ],
      [
        'an object marked by another copy of ProductCategoryParentInvalidError',
        {
          [Symbol.for(
            '@pimiento/backend-product-application/isProductCategoryParentInvalidError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ProductCategoryParentInvalidError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ProductCategoryParentInvalidError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
