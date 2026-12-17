import { beforeAll, describe, expect, it } from 'vitest';

import { AccessTokenInvalidError } from './AccessTokenInvalidError.js';

describe(AccessTokenInvalidError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a AccessTokenInvalidError', new AccessTokenInvalidError(), true],
      [
        'an object marked by another copy of AccessTokenInvalidError',
        {
          [Symbol.for(
            '@pimiento/backend-auth-application/isAccessTokenInvalidError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'AccessTokenInvalidError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = AccessTokenInvalidError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
