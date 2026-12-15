import { beforeAll, describe, expect, it } from 'vitest';

import { AccessTokenService } from './AccessTokenService.js';

const WELL_FORMED_TOKEN: string = 'Xt4Lq9Wm2Zr7Bn0Kc5Vy8Hd3Fs6Gj1Pa-Ue_Io4Np7R';

describe(AccessTokenService, () => {
  let accessTokenService: AccessTokenService;

  beforeAll(() => {
    accessTokenService = new AccessTokenService();
  });

  describe('.expiresAtFrom', () => {
    describe('having an issue time', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = accessTokenService.expiresAtFrom(
            new Date('2026-12-15T12:00:00.000Z'),
          );
        });

        it('should return 604800000 ms later', () => {
          expect(result).toStrictEqual(new Date('2026-12-22T12:00:00.000Z'));
        });
      });
    });
  });

  describe('.hashToken', () => {
    describe('having a token', () => {
      describe('when called twice', () => {
        let firstResult: unknown;
        let secondResult: unknown;

        beforeAll(() => {
          firstResult = accessTokenService.hashToken(WELL_FORMED_TOKEN);
          secondResult = accessTokenService.hashToken(WELL_FORMED_TOKEN);
        });

        it('should return its SHA-256 as 64 hex characters', () => {
          expect(firstResult).toBe(
            'f42cfebd1c6c838b758811609f11b74281cd2b9a32da16035ad7f9bd495eb67e',
          );
        });

        it('should return the same hash each time', () => {
          expect(secondResult).toBe(firstResult);
        });
      });
    });
  });

  describe('.isWellFormedToken', () => {
    describe.each<[string, string, boolean]>([
      ['43 base64url characters', WELL_FORMED_TOKEN, true],
      ['an empty string', '', false],
      ['42 characters', WELL_FORMED_TOKEN.slice(1), false],
      ['44 characters', `${WELL_FORMED_TOKEN}A`, false],
      [
        '43 characters with an equals sign',
        `${WELL_FORMED_TOKEN.slice(1)}=`,
        false,
      ],
    ])('having %s', (_: string, tokenFixture: string, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = accessTokenService.isWellFormedToken(tokenFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
