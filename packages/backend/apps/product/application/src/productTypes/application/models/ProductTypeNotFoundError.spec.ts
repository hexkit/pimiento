import { beforeAll, describe, expect, it } from 'vitest';

import { ProductTypeNotFoundError } from './ProductTypeNotFoundError.js';

describe(ProductTypeNotFoundError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a ProductTypeNotFoundError', new ProductTypeNotFoundError(), true],
      [
        'an object marked by another copy of ProductTypeNotFoundError',
        {
          [Symbol.for(
            '@pimiento/backend-product-application/isProductTypeNotFoundError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ProductTypeNotFoundError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ProductTypeNotFoundError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
