import { beforeAll, describe, expect, it } from 'vitest';

import { EmailVerificationTokenInvalidError } from './EmailVerificationTokenInvalidError.js';

describe(EmailVerificationTokenInvalidError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a EmailVerificationTokenInvalidError',
        new EmailVerificationTokenInvalidError(),
        true,
      ],
      [
        'an object marked by another copy of EmailVerificationTokenInvalidError',
        {
          [Symbol.for(
            '@pimiento/backend-auth-application/isEmailVerificationTokenInvalidError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'EmailVerificationTokenInvalidError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = EmailVerificationTokenInvalidError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
