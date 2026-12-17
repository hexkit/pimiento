import { beforeAll, describe, expect, it } from 'vitest';

import { OAuthKeySetRefreshStoreUnavailableError } from './OAuthKeySetRefreshStoreUnavailableError.js';

describe(OAuthKeySetRefreshStoreUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a OAuthKeySetRefreshStoreUnavailableError',
        new OAuthKeySetRefreshStoreUnavailableError(),
        true,
      ],
      [
        'an object marked by another copy of OAuthKeySetRefreshStoreUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-auth-application/isOAuthKeySetRefreshStoreUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'OAuthKeySetRefreshStoreUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = OAuthKeySetRefreshStoreUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
