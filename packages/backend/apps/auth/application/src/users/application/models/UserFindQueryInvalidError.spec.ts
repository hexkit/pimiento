import { beforeAll, describe, expect, it } from 'vitest';

import { UserFindQueryInvalidError } from './UserFindQueryInvalidError.js';

describe(UserFindQueryInvalidError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a UserFindQueryInvalidError', new UserFindQueryInvalidError(), true],
      [
        'an object marked by another copy of UserFindQueryInvalidError',
        {
          [Symbol.for(
            '@pimiento/backend-auth-application/isUserFindQueryInvalidError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'UserFindQueryInvalidError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = UserFindQueryInvalidError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
