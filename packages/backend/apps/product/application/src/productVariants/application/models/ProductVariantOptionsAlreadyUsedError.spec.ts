import { beforeAll, describe, expect, it } from 'vitest';

import { ProductVariantOptionsAlreadyUsedError } from './ProductVariantOptionsAlreadyUsedError.js';

describe(ProductVariantOptionsAlreadyUsedError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a ProductVariantOptionsAlreadyUsedError',
        new ProductVariantOptionsAlreadyUsedError(),
        true,
      ],
      [
        'an object marked by another copy of ProductVariantOptionsAlreadyUsedError',
        {
          [Symbol.for(
            '@pimiento/backend-product-application/isProductVariantOptionsAlreadyUsedError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ProductVariantOptionsAlreadyUsedError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ProductVariantOptionsAlreadyUsedError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
