import { beforeAll, describe, expect, it } from 'vitest';

import { readBearerToken } from './readBearerToken.js';

describe(readBearerToken, () => {
  describe.each<[string, string | undefined, string]>([
    ['a Bearer header', 'Bearer x', 'x'],
    ['a lowercase scheme', 'bearer x', 'x'],
    ['an uppercase scheme', 'BEARER x', 'x'],
    ['no header', undefined, ''],
    ['another scheme', 'Basic x', ''],
    ['a scheme without a token', 'Bearer', ''],
    ['two spaces after the scheme', 'Bearer  x', ' x'],
  ])(
    'having %s',
    (_: string, authorizationFixture: string | undefined, expected: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readBearerToken(authorizationFixture);
        });

        it(`should return ${JSON.stringify(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
