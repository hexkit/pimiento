import { beforeAll, describe, expect, it } from 'vitest';

import { PasswordResetTokenInvalidError } from './PasswordResetTokenInvalidError.js';

describe(PasswordResetTokenInvalidError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a PasswordResetTokenInvalidError',
        new PasswordResetTokenInvalidError(),
        true,
      ],
      [
        'an object marked by another copy of PasswordResetTokenInvalidError',
        {
          [Symbol.for(
            '@pimiento/backend-auth-application/isPasswordResetTokenInvalidError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'PasswordResetTokenInvalidError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = PasswordResetTokenInvalidError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
