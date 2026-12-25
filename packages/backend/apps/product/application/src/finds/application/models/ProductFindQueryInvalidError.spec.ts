import { beforeAll, describe, expect, it } from 'vitest';

import { ProductFindQueryInvalidError } from './ProductFindQueryInvalidError.js';

describe(ProductFindQueryInvalidError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a ProductFindQueryInvalidError',
        new ProductFindQueryInvalidError(),
        true,
      ],
      [
        'an object marked by another copy of ProductFindQueryInvalidError',
        {
          [Symbol.for(
            '@pimiento/backend-product-application/isProductFindQueryInvalidError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ProductFindQueryInvalidError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ProductFindQueryInvalidError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
