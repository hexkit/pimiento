import { beforeAll, describe, expect, it } from 'vitest';

import { UserDirectoryUnavailableError } from './UserDirectoryUnavailableError.js';

describe(UserDirectoryUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a UserDirectoryUnavailableError',
        new UserDirectoryUnavailableError(),
        true,
      ],
      [
        'an object marked by another copy of UserDirectoryUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-store-application/isUserDirectoryUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'UserDirectoryUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = UserDirectoryUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
