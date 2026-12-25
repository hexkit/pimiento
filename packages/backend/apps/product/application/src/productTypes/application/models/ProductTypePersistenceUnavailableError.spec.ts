import { beforeAll, describe, expect, it } from 'vitest';

import { ProductTypePersistenceUnavailableError } from './ProductTypePersistenceUnavailableError.js';

describe(ProductTypePersistenceUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a ProductTypePersistenceUnavailableError',
        new ProductTypePersistenceUnavailableError(),
        true,
      ],
      [
        'an object marked by another copy of ProductTypePersistenceUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-product-application/isProductTypePersistenceUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ProductTypePersistenceUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ProductTypePersistenceUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
