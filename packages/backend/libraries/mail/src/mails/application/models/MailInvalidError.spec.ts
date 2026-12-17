import { beforeAll, describe, expect, it } from 'vitest';

import { MailInvalidError } from './MailInvalidError.js';

describe(MailInvalidError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a MailInvalidError', new MailInvalidError(), true],
      [
        'an object marked by another copy of MailInvalidError',
        { [Symbol.for('@pimiento/backend-mail/isMailInvalidError')]: true },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'MailInvalidError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = MailInvalidError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
