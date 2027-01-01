import { beforeAll, describe, expect, it } from 'vitest';

import { ProductVariantNotShippableError } from './ProductVariantNotShippableError.js';

describe(ProductVariantNotShippableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a ProductVariantNotShippableError',
        new ProductVariantNotShippableError(),
        true,
      ],
      [
        'an object marked by another copy of ProductVariantNotShippableError',
        {
          [Symbol.for(
            '@pimiento/backend-cart-application/isProductVariantNotShippableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ProductVariantNotShippableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ProductVariantNotShippableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
