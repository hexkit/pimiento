import { beforeAll, describe, expect, it } from 'vitest';

import { StorePersistenceUnavailableError } from './StorePersistenceUnavailableError.js';

describe(StorePersistenceUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a StorePersistenceUnavailableError',
        new StorePersistenceUnavailableError(),
        true,
      ],
      [
        'an object marked by another copy of StorePersistenceUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-store-application/isStorePersistenceUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'StorePersistenceUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = StorePersistenceUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
