import { beforeAll, describe, expect, it } from 'vitest';

import { UserInvalidError } from './UserInvalidError.js';

describe(UserInvalidError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a UserInvalidError', new UserInvalidError(), true],
      [
        'an object marked by another copy of UserInvalidError',
        {
          [Symbol.for('@pimiento/backend-auth-application/isUserInvalidError')]:
            true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'UserInvalidError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = UserInvalidError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
