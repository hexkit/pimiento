import { beforeAll, describe, expect, it } from 'vitest';

import { ProductOptionPersistenceUnavailableError } from './ProductOptionPersistenceUnavailableError.js';

describe(ProductOptionPersistenceUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a ProductOptionPersistenceUnavailableError',
        new ProductOptionPersistenceUnavailableError(),
        true,
      ],
      [
        'an object marked by another copy of ProductOptionPersistenceUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-product-application/isProductOptionPersistenceUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ProductOptionPersistenceUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ProductOptionPersistenceUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
