import { beforeAll, describe, expect, it } from 'vitest';

import { StoreSearchQueryInvalidError } from './StoreSearchQueryInvalidError.js';

describe(StoreSearchQueryInvalidError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a StoreSearchQueryInvalidError',
        new StoreSearchQueryInvalidError(),
        true,
      ],
      [
        'an object marked by another copy of StoreSearchQueryInvalidError',
        {
          [Symbol.for(
            '@pimiento/backend-store-application/isStoreSearchQueryInvalidError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'StoreSearchQueryInvalidError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = StoreSearchQueryInvalidError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
