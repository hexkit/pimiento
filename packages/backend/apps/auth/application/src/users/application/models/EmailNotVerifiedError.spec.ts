import { beforeAll, describe, expect, it } from 'vitest';

import { EmailNotVerifiedError } from './EmailNotVerifiedError.js';

describe(EmailNotVerifiedError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a EmailNotVerifiedError', new EmailNotVerifiedError(), true],
      [
        'an object marked by another copy of EmailNotVerifiedError',
        {
          [Symbol.for(
            '@pimiento/backend-auth-application/isEmailNotVerifiedError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'EmailNotVerifiedError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = EmailNotVerifiedError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
