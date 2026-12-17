import { beforeAll, describe, expect, it } from 'vitest';

import { OAuthIdentityAlreadyUsedError } from './OAuthIdentityAlreadyUsedError.js';

describe(OAuthIdentityAlreadyUsedError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a OAuthIdentityAlreadyUsedError',
        new OAuthIdentityAlreadyUsedError(),
        true,
      ],
      [
        'an object marked by another copy of OAuthIdentityAlreadyUsedError',
        {
          [Symbol.for(
            '@pimiento/backend-auth-application/isOAuthIdentityAlreadyUsedError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'OAuthIdentityAlreadyUsedError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = OAuthIdentityAlreadyUsedError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
