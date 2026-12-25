import { beforeAll, describe, expect, it } from 'vitest';

import { ProductCategoryPersistenceUnavailableError } from './ProductCategoryPersistenceUnavailableError.js';

describe(ProductCategoryPersistenceUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a ProductCategoryPersistenceUnavailableError',
        new ProductCategoryPersistenceUnavailableError(),
        true,
      ],
      [
        'an object marked by another copy of ProductCategoryPersistenceUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-product-application/isProductCategoryPersistenceUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ProductCategoryPersistenceUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ProductCategoryPersistenceUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
