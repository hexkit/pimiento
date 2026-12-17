import { beforeAll, describe, expect, it } from 'vitest';

import { UserEmailAlreadyUsedError } from './UserEmailAlreadyUsedError.js';

describe(UserEmailAlreadyUsedError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a UserEmailAlreadyUsedError', new UserEmailAlreadyUsedError(), true],
      [
        'an object marked by another copy of UserEmailAlreadyUsedError',
        {
          [Symbol.for(
            '@pimiento/backend-auth-application/isUserEmailAlreadyUsedError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'UserEmailAlreadyUsedError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = UserEmailAlreadyUsedError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
