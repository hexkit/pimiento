import { beforeAll, describe, expect, it } from 'vitest';

import { AccessTokenStoreUnavailableError } from './AccessTokenStoreUnavailableError.js';

describe(AccessTokenStoreUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a AccessTokenStoreUnavailableError',
        new AccessTokenStoreUnavailableError(),
        true,
      ],
      [
        'an object marked by another copy of AccessTokenStoreUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-auth-application/isAccessTokenStoreUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'AccessTokenStoreUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = AccessTokenStoreUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
