import { beforeAll, describe, expect, it } from 'vitest';

import { ProductVariantNotPricedError } from './ProductVariantNotPricedError.js';

describe(ProductVariantNotPricedError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a ProductVariantNotPricedError',
        new ProductVariantNotPricedError(),
        true,
      ],
      [
        'an object marked by another copy of ProductVariantNotPricedError',
        {
          [Symbol.for(
            '@pimiento/backend-cart-application/isProductVariantNotPricedError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ProductVariantNotPricedError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ProductVariantNotPricedError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
