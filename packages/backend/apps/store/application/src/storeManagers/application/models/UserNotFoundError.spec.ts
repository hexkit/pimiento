import { beforeAll, describe, expect, it } from 'vitest';

import { UserNotFoundError } from './UserNotFoundError.js';

describe(UserNotFoundError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a UserNotFoundError', new UserNotFoundError(), true],
      [
        'an object marked by another copy of UserNotFoundError',
        {
          [Symbol.for(
            '@pimiento/backend-store-application/isUserNotFoundError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'UserNotFoundError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = UserNotFoundError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
