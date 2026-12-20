import { beforeAll, describe, expect, it } from 'vitest';

import { StoreEntityRefPersistenceUnavailableError } from './StoreEntityRefPersistenceUnavailableError.js';

describe(StoreEntityRefPersistenceUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a StoreEntityRefPersistenceUnavailableError',
        new StoreEntityRefPersistenceUnavailableError(),
        true,
      ],
      [
        'an object marked by another copy of StoreEntityRefPersistenceUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-fulfillment-application/isStoreEntityRefPersistenceUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'StoreEntityRefPersistenceUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = StoreEntityRefPersistenceUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
