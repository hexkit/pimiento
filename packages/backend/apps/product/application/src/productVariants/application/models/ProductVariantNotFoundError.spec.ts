import { beforeAll, describe, expect, it } from 'vitest';

import { ProductVariantNotFoundError } from './ProductVariantNotFoundError.js';

describe(ProductVariantNotFoundError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a ProductVariantNotFoundError',
        new ProductVariantNotFoundError(),
        true,
      ],
      [
        'an object marked by another copy of ProductVariantNotFoundError',
        {
          [Symbol.for(
            '@pimiento/backend-product-application/isProductVariantNotFoundError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ProductVariantNotFoundError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ProductVariantNotFoundError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
