import { beforeAll, describe, expect, it } from 'vitest';

import { IndexedProductPersistenceUnavailableError } from './IndexedProductPersistenceUnavailableError.js';

describe(IndexedProductPersistenceUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a IndexedProductPersistenceUnavailableError',
        new IndexedProductPersistenceUnavailableError(),
        true,
      ],
      [
        'an object marked by another copy of IndexedProductPersistenceUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-product-application/isIndexedProductPersistenceUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'IndexedProductPersistenceUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = IndexedProductPersistenceUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
