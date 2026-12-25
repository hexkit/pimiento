import { beforeAll, describe, expect, it } from 'vitest';

import { ProductVariantCodeAlreadyUsedError } from './ProductVariantCodeAlreadyUsedError.js';

describe(ProductVariantCodeAlreadyUsedError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a ProductVariantCodeAlreadyUsedError',
        new ProductVariantCodeAlreadyUsedError(),
        true,
      ],
      [
        'an object marked by another copy of ProductVariantCodeAlreadyUsedError',
        {
          [Symbol.for(
            '@pimiento/backend-product-application/isProductVariantCodeAlreadyUsedError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ProductVariantCodeAlreadyUsedError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ProductVariantCodeAlreadyUsedError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
