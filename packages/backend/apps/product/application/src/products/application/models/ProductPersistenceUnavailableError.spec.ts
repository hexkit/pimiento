import { beforeAll, describe, expect, it } from 'vitest';

import { ProductPersistenceUnavailableError } from './ProductPersistenceUnavailableError.js';

describe(ProductPersistenceUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a ProductPersistenceUnavailableError',
        new ProductPersistenceUnavailableError(),
        true,
      ],
      [
        'an object marked by another copy of ProductPersistenceUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-product-application/isProductPersistenceUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ProductPersistenceUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ProductPersistenceUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
