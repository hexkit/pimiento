import { beforeAll, describe, expect, it } from 'vitest';

import { ProductCategoryHandleAlreadyUsedError } from './ProductCategoryHandleAlreadyUsedError.js';

describe(ProductCategoryHandleAlreadyUsedError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a ProductCategoryHandleAlreadyUsedError',
        new ProductCategoryHandleAlreadyUsedError(),
        true,
      ],
      [
        'an object marked by another copy of ProductCategoryHandleAlreadyUsedError',
        {
          [Symbol.for(
            '@pimiento/backend-product-application/isProductCategoryHandleAlreadyUsedError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ProductCategoryHandleAlreadyUsedError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ProductCategoryHandleAlreadyUsedError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
