import { beforeAll, describe, expect, it } from 'vitest';

import { ProductVariantPersistenceUnavailableError } from './ProductVariantPersistenceUnavailableError.js';

describe(ProductVariantPersistenceUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a ProductVariantPersistenceUnavailableError',
        new ProductVariantPersistenceUnavailableError(),
        true,
      ],
      [
        'an object marked by another copy of ProductVariantPersistenceUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-product-application/isProductVariantPersistenceUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ProductVariantPersistenceUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ProductVariantPersistenceUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
