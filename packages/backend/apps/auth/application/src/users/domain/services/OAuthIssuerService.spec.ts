import { beforeAll, describe, expect, it } from 'vitest';

import { OAuthIssuerService } from './OAuthIssuerService.js';

describe(OAuthIssuerService, () => {
  let oauthIssuerService: OAuthIssuerService;

  beforeAll(() => {
    oauthIssuerService = new OAuthIssuerService();
  });

  describe('.isValidIssuer', () => {
    describe('having an https issuer with a host', () => {
      let issuerFixture: string;

      beforeAll(() => {
        issuerFixture = 'https://accounts.google.com';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = oauthIssuerService.isValidIssuer(issuerFixture);
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });

    describe('having an http issuer', () => {
      let issuerFixture: string;

      beforeAll(() => {
        issuerFixture = 'http://accounts.google.com';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = oauthIssuerService.isValidIssuer(issuerFixture);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having an issuer with a query', () => {
      let issuerFixture: string;

      beforeAll(() => {
        issuerFixture = 'https://accounts.google.com?tenant=1';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = oauthIssuerService.isValidIssuer(issuerFixture);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having an issuer with a fragment', () => {
      let issuerFixture: string;

      beforeAll(() => {
        issuerFixture = 'https://accounts.google.com#tenant';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = oauthIssuerService.isValidIssuer(issuerFixture);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having an issuer with userinfo', () => {
      let issuerFixture: string;

      beforeAll(() => {
        issuerFixture = 'https://user:secret@accounts.google.com';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = oauthIssuerService.isValidIssuer(issuerFixture);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having an issuer with a password-only userinfo', () => {
      let issuerFixture: string;

      beforeAll(() => {
        issuerFixture = 'https://:secret@accounts.google.com';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = oauthIssuerService.isValidIssuer(issuerFixture);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having an issuer with an empty query delimiter', () => {
      let issuerFixture: string;

      beforeAll(() => {
        issuerFixture = 'https://accounts.google.com?';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = oauthIssuerService.isValidIssuer(issuerFixture);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having an issuer with an empty fragment delimiter', () => {
      let issuerFixture: string;

      beforeAll(() => {
        issuerFixture = 'https://accounts.google.com#';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = oauthIssuerService.isValidIssuer(issuerFixture);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having an issuer that is not a URL', () => {
      let issuerFixture: string;

      beforeAll(() => {
        issuerFixture = 'accounts.google.com';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = oauthIssuerService.isValidIssuer(issuerFixture);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });
  });

  describe('.openIdConfigurationUrl', () => {
    describe('having an issuer with no path', () => {
      let issuerFixture: string;

      beforeAll(() => {
        issuerFixture = 'https://accounts.google.com';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = oauthIssuerService.openIdConfigurationUrl(issuerFixture);
        });

        it('should return the OpenID configuration URL', () => {
          expect(result).toBe(
            'https://accounts.google.com/.well-known/openid-configuration',
          );
        });
      });
    });

    describe('having an issuer with a path and a trailing slash', () => {
      let issuerFixture: string;

      beforeAll(() => {
        issuerFixture = 'https://example.com/issuer1/';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = oauthIssuerService.openIdConfigurationUrl(issuerFixture);
        });

        it('should return the OpenID configuration URL after the path', () => {
          expect(result).toBe(
            'https://example.com/issuer1/.well-known/openid-configuration',
          );
        });
      });
    });
  });

  describe('.authorizationServerMetadataUrl', () => {
    describe('having an issuer with no path', () => {
      let issuerFixture: string;

      beforeAll(() => {
        issuerFixture = 'https://accounts.google.com';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result =
            oauthIssuerService.authorizationServerMetadataUrl(issuerFixture);
        });

        it('should return the authorization server metadata URL', () => {
          expect(result).toBe(
            'https://accounts.google.com/.well-known/oauth-authorization-server',
          );
        });
      });
    });

    describe('having an issuer with a path and a trailing slash', () => {
      let issuerFixture: string;

      beforeAll(() => {
        issuerFixture = 'https://example.com/issuer1/';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result =
            oauthIssuerService.authorizationServerMetadataUrl(issuerFixture);
        });

        it('should return the authorization server metadata URL before the path', () => {
          expect(result).toBe(
            'https://example.com/.well-known/oauth-authorization-server/issuer1',
          );
        });
      });
    });
  });

  describe('.isValidSubject', () => {
    describe('having a subject of 255 ASCII characters', () => {
      let subjectFixture: string;

      beforeAll(() => {
        subjectFixture = 'a'.repeat(255);
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = oauthIssuerService.isValidSubject(subjectFixture);
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });

    describe('having an empty subject', () => {
      let subjectFixture: string;

      beforeAll(() => {
        subjectFixture = '';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = oauthIssuerService.isValidSubject(subjectFixture);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a subject of 256 characters', () => {
      let subjectFixture: string;

      beforeAll(() => {
        subjectFixture = 'a'.repeat(256);
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = oauthIssuerService.isValidSubject(subjectFixture);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a subject containing U+0000', () => {
      let subjectFixture: string;

      beforeAll(() => {
        subjectFixture = '1101694844\u000074386276334';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = oauthIssuerService.isValidSubject(subjectFixture);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a subject with a non-ASCII character', () => {
      let subjectFixture: string;

      beforeAll(() => {
        subjectFixture = 'subjéct';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = oauthIssuerService.isValidSubject(subjectFixture);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });
  });
});
