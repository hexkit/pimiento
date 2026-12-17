import { beforeAll, describe, expect, it } from 'vitest';

import { MailServerUnavailableError } from './MailServerUnavailableError.js';

describe(MailServerUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a MailServerUnavailableError', new MailServerUnavailableError(), true],
      [
        'an object marked by another copy of MailServerUnavailableError',
        {
          [Symbol.for('@pimiento/backend-mail/isMailServerUnavailableError')]:
            true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'MailServerUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = MailServerUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
