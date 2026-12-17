import { beforeAll, describe, expect, it } from 'vitest';

import { AuthenticationFailedError } from './AuthenticationFailedError.js';

describe(AuthenticationFailedError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a AuthenticationFailedError', new AuthenticationFailedError(), true],
      [
        'an object marked by another copy of AuthenticationFailedError',
        {
          [Symbol.for(
            '@pimiento/backend-auth-application/isAuthenticationFailedError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'AuthenticationFailedError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = AuthenticationFailedError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
