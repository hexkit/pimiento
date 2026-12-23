import { beforeAll, describe, expect, it } from 'vitest';

import { StoreFindQueryInvalidError } from './StoreFindQueryInvalidError.js';

describe(StoreFindQueryInvalidError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a StoreFindQueryInvalidError', new StoreFindQueryInvalidError(), true],
      [
        'an object marked by another copy of StoreFindQueryInvalidError',
        {
          [Symbol.for(
            '@pimiento/backend-store-application/isStoreFindQueryInvalidError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'StoreFindQueryInvalidError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = StoreFindQueryInvalidError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
