import { beforeAll, describe, expect, it } from 'vitest';

import { OAuthIssuerAlreadyLinkedError } from './OAuthIssuerAlreadyLinkedError.js';

describe(OAuthIssuerAlreadyLinkedError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a OAuthIssuerAlreadyLinkedError',
        new OAuthIssuerAlreadyLinkedError(),
        true,
      ],
      [
        'an object marked by another copy of OAuthIssuerAlreadyLinkedError',
        {
          [Symbol.for(
            '@pimiento/backend-auth-application/isOAuthIssuerAlreadyLinkedError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'OAuthIssuerAlreadyLinkedError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = OAuthIssuerAlreadyLinkedError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
