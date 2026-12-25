import { beforeAll, describe, expect, it } from 'vitest';

import { ProductImageNotFoundError } from './ProductImageNotFoundError.js';

describe(ProductImageNotFoundError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a ProductImageNotFoundError', new ProductImageNotFoundError(), true],
      [
        'an object marked by another copy of ProductImageNotFoundError',
        {
          [Symbol.for(
            '@pimiento/backend-product-application/isProductImageNotFoundError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ProductImageNotFoundError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ProductImageNotFoundError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
