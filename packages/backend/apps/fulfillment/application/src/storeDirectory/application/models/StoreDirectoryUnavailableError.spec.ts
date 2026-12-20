import { beforeAll, describe, expect, it } from 'vitest';

import { StoreDirectoryUnavailableError } from './StoreDirectoryUnavailableError.js';

describe(StoreDirectoryUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a StoreDirectoryUnavailableError',
        new StoreDirectoryUnavailableError(),
        true,
      ],
      [
        'an object marked by another copy of StoreDirectoryUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-fulfillment-application/isStoreDirectoryUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'StoreDirectoryUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = StoreDirectoryUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
