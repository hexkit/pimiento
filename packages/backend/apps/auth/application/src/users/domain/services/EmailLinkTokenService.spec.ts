import { beforeAll, describe, expect, it } from 'vitest';

import { EmailLinkTokenService } from './EmailLinkTokenService.js';

const WELL_FORMED_TOKEN: string = 'q9Vb2Xc7Nf4Lk0Ws8Rt6Yp1Hm3Jd5Ga-Ze_Uo7Ix2Qv';

describe(EmailLinkTokenService, () => {
  let emailLinkTokenService: EmailLinkTokenService;

  beforeAll(() => {
    emailLinkTokenService = new EmailLinkTokenService();
  });

  describe('.isWellFormedToken', () => {
    describe.each<[string, string, boolean]>([
      ['43 base64url characters', WELL_FORMED_TOKEN, true],
      ['42 characters', WELL_FORMED_TOKEN.slice(1), false],
      ['44 characters', `${WELL_FORMED_TOKEN}A`, false],
      ['a plus sign', `+${WELL_FORMED_TOKEN.slice(1)}`, false],
      ['an equals sign', `${WELL_FORMED_TOKEN.slice(1)}=`, false],
      ['a trailing line feed', `${WELL_FORMED_TOKEN.slice(1)}\n`, false],
    ])('having %s', (_: string, tokenFixture: string, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = emailLinkTokenService.isWellFormedToken(tokenFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });

  describe('.hashToken', () => {
    describe('having a token', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = emailLinkTokenService.hashToken(WELL_FORMED_TOKEN);
        });

        it('should return its SHA-256 as 64 hex characters', () => {
          expect(result).toBe(
            'cee17b513f721820f4c0a6146a2e7f74118762b16527016b93a3222ddb5a5a70',
          );
        });
      });
    });
  });

  describe('.passwordResetExpiresAtFrom', () => {
    describe.each<[string, string, string]>([
      ['an issue time', '2026-12-14T12:00:00.000Z', '2026-12-14T13:00:00.000Z'],
      [
        'an issue time an hour before a daylight saving change',
        '2026-03-29T00:30:00.000Z',
        '2026-03-29T01:30:00.000Z',
      ],
    ])(
      'having %s',
      (_: string, issuedAtFixture: string, expectedExpiresAt: string) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = emailLinkTokenService.passwordResetExpiresAtFrom(
              new Date(issuedAtFixture),
            );
          });

          it('should return 1 hour later', () => {
            expect(result).toStrictEqual(new Date(expectedExpiresAt));
          });
        });
      },
    );
  });

  describe('.verificationExpiresAtFrom', () => {
    describe.each<[string, string, string]>([
      ['an issue time', '2026-12-14T12:00:00.000Z', '2026-12-15T12:00:00.000Z'],
      [
        'an issue time the day before a daylight saving change',
        '2026-03-28T12:00:00.000Z',
        '2026-03-29T12:00:00.000Z',
      ],
    ])(
      'having %s',
      (_: string, issuedAtFixture: string, expectedExpiresAt: string) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = emailLinkTokenService.verificationExpiresAtFrom(
              new Date(issuedAtFixture),
            );
          });

          it('should return 24 hours later', () => {
            expect(result).toStrictEqual(new Date(expectedExpiresAt));
          });
        });
      },
    );
  });
});
