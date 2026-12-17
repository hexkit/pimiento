import { beforeAll, describe, expect, it } from 'vitest';

import { OAuthProviderError } from './OAuthProviderError.js';

describe(OAuthProviderError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a OAuthProviderError', new OAuthProviderError('message fixture'), true],
      [
        'an object marked by another copy of OAuthProviderError',
        {
          [Symbol.for(
            '@pimiento/backend-auth-application/isOAuthProviderError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'OAuthProviderError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = OAuthProviderError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
