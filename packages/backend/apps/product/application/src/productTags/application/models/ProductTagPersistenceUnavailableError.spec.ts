import { beforeAll, describe, expect, it } from 'vitest';

import { ProductTagPersistenceUnavailableError } from './ProductTagPersistenceUnavailableError.js';

describe(ProductTagPersistenceUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a ProductTagPersistenceUnavailableError',
        new ProductTagPersistenceUnavailableError(),
        true,
      ],
      [
        'an object marked by another copy of ProductTagPersistenceUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-product-application/isProductTagPersistenceUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ProductTagPersistenceUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ProductTagPersistenceUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
