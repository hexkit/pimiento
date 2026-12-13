import { beforeAll, describe, expect, it } from 'vitest';

import { UserFixtures } from '../fixtures/UserFixtures.js';
import { AuthenticationFailedError } from '../models/AuthenticationFailedError.js';
import { type OAuthIssuerSubject } from '../models/OAuthIssuerSubject.js';
import { IdTokenClaimsReader } from './IdTokenClaimsReader.js';

function captureError(callback: () => unknown): unknown {
  try {
    callback();
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}

describe(IdTokenClaimsReader, () => {
  let idTokenClaimsReader: IdTokenClaimsReader;

  beforeAll(() => {
    idTokenClaimsReader = new IdTokenClaimsReader();
  });

  describe('.readIssuerAndSubject', () => {
    describe('having a three-segment token with a string iss and sub', () => {
      let idTokenFixture: string;

      beforeAll(() => {
        idTokenFixture = UserFixtures.anyIdToken;
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = idTokenClaimsReader.readIssuerAndSubject(idTokenFixture);
        });

        it('should return the issuer and the subject', () => {
          const expected: OAuthIssuerSubject = {
            issuer: UserFixtures.anyIssuer,
            subject: UserFixtures.anySubject,
          };

          expect(result).toStrictEqual(expected);
        });
      });
    });

    describe('having a two-segment token', () => {
      let idTokenFixture: string;

      beforeAll(() => {
        const [header, payload]: string[] = UserFixtures.anyIdToken.split('.');

        idTokenFixture = `${header ?? ''}.${payload ?? ''}`;
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            idTokenClaimsReader.readIssuerAndSubject(idTokenFixture),
          );
        });

        it('should throw an AuthenticationFailedError', () => {
          expect(result).toStrictEqual(new AuthenticationFailedError());
        });
      });
    });

    describe('having a token whose payload is not base64url JSON', () => {
      let idTokenFixture: string;

      beforeAll(() => {
        const [header, , signature]: string[] =
          UserFixtures.anyIdToken.split('.');
        const payload: string = Buffer.from('not json').toString('base64url');

        idTokenFixture = `${header ?? ''}.${payload}.${signature ?? ''}`;
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            idTokenClaimsReader.readIssuerAndSubject(idTokenFixture),
          );
        });

        it('should throw an AuthenticationFailedError', () => {
          expect(result).toBeInstanceOf(AuthenticationFailedError);
        });
      });
    });

    describe('having a token whose payload is a JSON array', () => {
      let idTokenFixture: string;

      beforeAll(() => {
        idTokenFixture = UserFixtures.idTokenWithPayload([
          UserFixtures.anyIssuer,
          UserFixtures.anySubject,
        ]);
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            idTokenClaimsReader.readIssuerAndSubject(idTokenFixture),
          );
        });

        it('should throw an AuthenticationFailedError', () => {
          expect(result).toStrictEqual(new AuthenticationFailedError());
        });
      });
    });

    describe('having a token whose payload is JSON null', () => {
      let idTokenFixture: string;

      beforeAll(() => {
        idTokenFixture = UserFixtures.idTokenWithPayload(null);
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            idTokenClaimsReader.readIssuerAndSubject(idTokenFixture),
          );
        });

        it('should throw an AuthenticationFailedError', () => {
          expect(result).toStrictEqual(new AuthenticationFailedError());
        });
      });
    });

    describe('having a token whose payload is a JSON string', () => {
      let idTokenFixture: string;

      beforeAll(() => {
        idTokenFixture = UserFixtures.idTokenWithPayload('text');
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            idTokenClaimsReader.readIssuerAndSubject(idTokenFixture),
          );
        });

        it('should throw an AuthenticationFailedError', () => {
          expect(result).toStrictEqual(new AuthenticationFailedError());
        });
      });
    });

    describe('having a token whose payload is a JSON number', () => {
      let idTokenFixture: string;

      beforeAll(() => {
        idTokenFixture = UserFixtures.idTokenWithPayload(42);
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            idTokenClaimsReader.readIssuerAndSubject(idTokenFixture),
          );
        });

        it('should throw an AuthenticationFailedError', () => {
          expect(result).toStrictEqual(new AuthenticationFailedError());
        });
      });
    });

    describe('having a token with no iss', () => {
      let idTokenFixture: string;

      beforeAll(() => {
        idTokenFixture = UserFixtures.idTokenWithPayload({
          sub: UserFixtures.anySubject,
        });
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            idTokenClaimsReader.readIssuerAndSubject(idTokenFixture),
          );
        });

        it('should throw an AuthenticationFailedError', () => {
          expect(result).toStrictEqual(new AuthenticationFailedError());
        });
      });
    });

    describe('having a token with a numeric sub', () => {
      let idTokenFixture: string;

      beforeAll(() => {
        idTokenFixture = UserFixtures.idTokenWithPayload({
          iss: UserFixtures.anyIssuer,
          sub: 110169484474386,
        });
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = captureError(() =>
            idTokenClaimsReader.readIssuerAndSubject(idTokenFixture),
          );
        });

        it('should throw an AuthenticationFailedError', () => {
          expect(result).toStrictEqual(new AuthenticationFailedError());
        });
      });
    });
  });
});
