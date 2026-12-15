import { describe, expect, it } from 'vitest';

import { UserFixtures } from '../fixtures/UserFixtures.ts';
import { isSelfServiceTokenWellFormed } from './isSelfServiceTokenWellFormed.ts';

describe(isSelfServiceTokenWellFormed, () => {
  describe.each<[string, string | string[] | undefined, boolean]>([
    ['a 43 character base64url token', UserFixtures.anySelfServiceToken, true],
    ['a shorter token', 'abc', false],
    ['a token with a forbidden character', `${'a'.repeat(42)}=`, false],
    ['repeated tokens', [UserFixtures.anySelfServiceToken], false],
    ['no token', undefined, false],
  ])(
    'having %s',
    (
      _tokenDescription: string,
      token: string | string[] | undefined,
      expected: boolean,
    ) => {
      describe('when called', () => {
        it(`should return ${String(expected)}`, () => {
          expect(isSelfServiceTokenWellFormed(token)).toBe(expected);
        });
      });
    },
  );
});
