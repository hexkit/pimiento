import { beforeAll, describe, expect, it } from 'vitest';

import { OAuthNonceStoreUnavailableError } from './OAuthNonceStoreUnavailableError.js';

describe(OAuthNonceStoreUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a OAuthNonceStoreUnavailableError',
        new OAuthNonceStoreUnavailableError(),
        true,
      ],
      [
        'an object marked by another copy of OAuthNonceStoreUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-auth-application/isOAuthNonceStoreUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'OAuthNonceStoreUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = OAuthNonceStoreUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
