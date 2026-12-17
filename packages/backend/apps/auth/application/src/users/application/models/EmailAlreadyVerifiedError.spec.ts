import { beforeAll, describe, expect, it } from 'vitest';

import { EmailAlreadyVerifiedError } from './EmailAlreadyVerifiedError.js';

describe(EmailAlreadyVerifiedError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a EmailAlreadyVerifiedError', new EmailAlreadyVerifiedError(), true],
      [
        'an object marked by another copy of EmailAlreadyVerifiedError',
        {
          [Symbol.for(
            '@pimiento/backend-auth-application/isEmailAlreadyVerifiedError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'EmailAlreadyVerifiedError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = EmailAlreadyVerifiedError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
