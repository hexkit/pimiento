import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type MockInstance,
  vitest,
} from 'vitest';

import { UserFixtures } from '../../../application/fixtures/UserFixtures.js';
import { OAuthProviderError } from '../../../application/models/OAuthProviderError.js';
import { type OAuthProviderKeySet } from '../../oauth/models/OAuthProviderKeySet.js';
import { type OAuthProviderMetadata } from '../../oauth/models/OAuthProviderMetadata.js';
import { OAuthProviderHttpClient } from './OAuthProviderHttpClient.js';

const EXPECTED_REQUEST_INIT: RequestInit = {
  headers: {
    accept: 'application/json',
  },
  signal: expect.any(AbortSignal),
};

function buildJsonResponse(body: unknown, status: number = 200): Response {
  return new Response(JSON.stringify(body), {
    headers: {
      'content-type': 'application/json',
    },
    status,
  });
}

function buildNotFoundResponse(): Response {
  return new Response('Not Found', {
    status: 404,
  });
}

async function catchError(run: () => Promise<unknown>): Promise<unknown> {
  try {
    await run();
  } catch (error: unknown) {
    return error;
  }

  throw new Error('Expected an error');
}

describe(OAuthProviderHttpClient, () => {
  let fetchMock: MockInstance<typeof fetch>;
  let oauthProviderHttpClient: OAuthProviderHttpClient;

  beforeAll(() => {
    fetchMock = vitest
      .spyOn(globalThis, 'fetch')
      .mockRejectedValue(new Error('Unexpected fetch() call'));

    oauthProviderHttpClient = new OAuthProviderHttpClient();
  });

  afterAll(() => {
    fetchMock.mockRestore();
  });

  describe('.fetchMetadata', () => {
    describe('having the issuer "https://accounts.google.com"', () => {
      let issuerFixture: string;

      beforeAll(() => {
        issuerFixture = UserFixtures.anyIssuer;
      });

      describe('when called, and the OpenID configuration answers 200', () => {
        let result: unknown;

        beforeAll(async () => {
          fetchMock.mockResolvedValueOnce(
            buildJsonResponse({
              issuer: issuerFixture,
              jwks_uri: UserFixtures.anyJwksUri,
            }),
          );

          result = await oauthProviderHttpClient.fetchMetadata(issuerFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call fetch() with the OpenID configuration URL', () => {
          expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
            'https://accounts.google.com/.well-known/openid-configuration',
            EXPECTED_REQUEST_INIT,
          );
        });

        it('should return OAuthProviderMetadata', () => {
          const expected: OAuthProviderMetadata = {
            issuer: issuerFixture,
            jwksUri: UserFixtures.anyJwksUri,
          };

          expect(result).toStrictEqual(expected);
        });
      });
    });

    describe('having the issuer "https://example.com/issuer1"', () => {
      let issuerFixture: string;
      let jwksUriFixture: string;

      beforeAll(() => {
        issuerFixture = 'https://example.com/issuer1';
        jwksUriFixture = 'https://example.com/issuer1/jwks';
      });

      describe('when called, and the OpenID configuration answers 200', () => {
        let result: unknown;

        beforeAll(async () => {
          fetchMock.mockResolvedValueOnce(
            buildJsonResponse({
              issuer: issuerFixture,
              jwks_uri: jwksUriFixture,
            }),
          );

          result = await oauthProviderHttpClient.fetchMetadata(issuerFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call fetch() with the OpenID configuration URL', () => {
          expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
            'https://example.com/issuer1/.well-known/openid-configuration',
            EXPECTED_REQUEST_INIT,
          );
        });

        it('should return OAuthProviderMetadata', () => {
          const expected: OAuthProviderMetadata = {
            issuer: issuerFixture,
            jwksUri: jwksUriFixture,
          };

          expect(result).toStrictEqual(expected);
        });
      });

      describe('when called, and the OpenID configuration answers 404, and the authorization server metadata answers 200', () => {
        let result: unknown;

        beforeAll(async () => {
          fetchMock
            .mockResolvedValueOnce(buildNotFoundResponse())
            .mockResolvedValueOnce(
              buildJsonResponse({
                issuer: issuerFixture,
                jwks_uri: jwksUriFixture,
              }),
            );

          result = await oauthProviderHttpClient.fetchMetadata(issuerFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call fetch() twice', () => {
          expect(fetchMock).toHaveBeenCalledTimes(2);
        });

        it('should call fetch() with the OpenID configuration URL first', () => {
          expect(fetchMock).toHaveBeenNthCalledWith(
            1,
            'https://example.com/issuer1/.well-known/openid-configuration',
            EXPECTED_REQUEST_INIT,
          );
        });

        it('should call fetch() with the authorization server metadata URL second', () => {
          expect(fetchMock).toHaveBeenNthCalledWith(
            2,
            'https://example.com/.well-known/oauth-authorization-server/issuer1',
            EXPECTED_REQUEST_INIT,
          );
        });

        it('should return OAuthProviderMetadata', () => {
          const expected: OAuthProviderMetadata = {
            issuer: issuerFixture,
            jwksUri: jwksUriFixture,
          };

          expect(result).toStrictEqual(expected);
        });
      });

      describe('when called, and both documents answer 404', () => {
        let result: unknown;

        beforeAll(async () => {
          fetchMock
            .mockResolvedValueOnce(buildNotFoundResponse())
            .mockResolvedValueOnce(buildNotFoundResponse());

          result = await catchError(async () =>
            oauthProviderHttpClient.fetchMetadata(issuerFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call fetch() twice', () => {
          expect(fetchMock).toHaveBeenCalledTimes(2);
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty(
            'message',
            'https://example.com/.well-known/oauth-authorization-server/issuer1 answered 404',
          );
        });
      });

      describe('when called, and fetch() rejects with a network error', () => {
        let networkErrorFixture: TypeError;
        let result: unknown;

        beforeAll(async () => {
          networkErrorFixture = new TypeError('fetch failed');

          fetchMock.mockRejectedValueOnce(networkErrorFixture);

          result = await catchError(async () =>
            oauthProviderHttpClient.fetchMetadata(issuerFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call fetch() once', () => {
          expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
            'https://example.com/issuer1/.well-known/openid-configuration',
            EXPECTED_REQUEST_INIT,
          );
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty('cause', networkErrorFixture);
        });
      });

      describe('when called, and fetch() rejects with a timeout', () => {
        let timeoutErrorFixture: DOMException;
        let result: unknown;

        beforeAll(async () => {
          timeoutErrorFixture = new DOMException(
            'The operation was aborted due to timeout',
            'TimeoutError',
          );

          fetchMock.mockRejectedValueOnce(timeoutErrorFixture);

          result = await catchError(async () =>
            oauthProviderHttpClient.fetchMetadata(issuerFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call fetch() once', () => {
          expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
            'https://example.com/issuer1/.well-known/openid-configuration',
            EXPECTED_REQUEST_INIT,
          );
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty('cause', timeoutErrorFixture);
        });
      });

      describe('when called, and the OpenID configuration answers 200 with another issuer', () => {
        let result: unknown;

        beforeAll(async () => {
          fetchMock.mockResolvedValueOnce(
            buildJsonResponse({
              issuer: 'https://example.com/issuer2',
              jwks_uri: jwksUriFixture,
            }),
          );

          result = await catchError(async () =>
            oauthProviderHttpClient.fetchMetadata(issuerFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call fetch() once', () => {
          expect(fetchMock).toHaveBeenCalledTimes(1);
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty(
            'message',
            'https://example.com/issuer1/.well-known/openid-configuration names another issuer',
          );
        });
      });

      describe('when called, and the OpenID configuration answers 200 without "jwks_uri"', () => {
        let result: unknown;

        beforeAll(async () => {
          fetchMock.mockResolvedValueOnce(
            buildJsonResponse({
              issuer: issuerFixture,
            }),
          );

          result = await catchError(async () =>
            oauthProviderHttpClient.fetchMetadata(issuerFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call fetch() once', () => {
          expect(fetchMock).toHaveBeenCalledTimes(1);
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty(
            'message',
            'https://example.com/issuer1/.well-known/openid-configuration has no https "jwks_uri"',
          );
        });
      });

      describe('when called, and the OpenID configuration answers 200 with an http "jwks_uri"', () => {
        let result: unknown;

        beforeAll(async () => {
          fetchMock.mockResolvedValueOnce(
            buildJsonResponse({
              issuer: issuerFixture,
              jwks_uri: 'http://example.com/issuer1/jwks',
            }),
          );

          result = await catchError(async () =>
            oauthProviderHttpClient.fetchMetadata(issuerFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call fetch() once', () => {
          expect(fetchMock).toHaveBeenCalledTimes(1);
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty(
            'message',
            'https://example.com/issuer1/.well-known/openid-configuration has no https "jwks_uri"',
          );
        });
      });

      describe('when called, and the OpenID configuration answers 200 with a body that is not JSON', () => {
        let result: unknown;

        beforeAll(async () => {
          fetchMock.mockResolvedValueOnce(
            new Response('<html></html>', {
              headers: {
                'content-type': 'text/html',
              },
              status: 200,
            }),
          );

          result = await catchError(async () =>
            oauthProviderHttpClient.fetchMetadata(issuerFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call fetch() once', () => {
          expect(fetchMock).toHaveBeenCalledTimes(1);
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty(
            'message',
            'https://example.com/issuer1/.well-known/openid-configuration is not JSON',
          );
        });
      });

      describe('when called, and the OpenID configuration answers 200 with a JSON array', () => {
        let result: unknown;

        beforeAll(async () => {
          fetchMock.mockResolvedValueOnce(buildJsonResponse([]));

          result = await catchError(async () =>
            oauthProviderHttpClient.fetchMetadata(issuerFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call fetch() once', () => {
          expect(fetchMock).toHaveBeenCalledTimes(1);
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty(
            'message',
            'https://example.com/issuer1/.well-known/openid-configuration is not a JSON object',
          );
        });
      });
    });

    describe('having the issuer "https://idp.example.com"', () => {
      let issuerFixture: string;
      let jwksUriFixture: string;

      beforeAll(() => {
        issuerFixture = 'https://idp.example.com';
        jwksUriFixture = 'https://idp.example.com/jwks';
      });

      describe('when called, and the OpenID configuration answers 404, and the authorization server metadata answers 200', () => {
        let result: unknown;

        beforeAll(async () => {
          fetchMock
            .mockResolvedValueOnce(buildNotFoundResponse())
            .mockResolvedValueOnce(
              buildJsonResponse({
                issuer: issuerFixture,
                jwks_uri: jwksUriFixture,
              }),
            );

          result = await oauthProviderHttpClient.fetchMetadata(issuerFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call fetch() twice', () => {
          expect(fetchMock).toHaveBeenCalledTimes(2);
        });

        it('should call fetch() with the OpenID configuration URL first', () => {
          expect(fetchMock).toHaveBeenNthCalledWith(
            1,
            'https://idp.example.com/.well-known/openid-configuration',
            EXPECTED_REQUEST_INIT,
          );
        });

        it('should call fetch() with the authorization server metadata URL second', () => {
          expect(fetchMock).toHaveBeenNthCalledWith(
            2,
            'https://idp.example.com/.well-known/oauth-authorization-server',
            EXPECTED_REQUEST_INIT,
          );
        });

        it('should return OAuthProviderMetadata', () => {
          const expected: OAuthProviderMetadata = {
            issuer: issuerFixture,
            jwksUri: jwksUriFixture,
          };

          expect(result).toStrictEqual(expected);
        });
      });
    });

    describe('having an issuer with a composed non-ASCII character', () => {
      let issuerFixture: string;

      beforeAll(() => {
        // U+00E9. The document names its NFD form, `e` plus U+0301.
        issuerFixture = 'https://example.com/café';
      });

      describe('when called, and the OpenID configuration answers 200 with the decomposed issuer', () => {
        let result: unknown;

        beforeAll(async () => {
          fetchMock.mockResolvedValueOnce(
            buildJsonResponse({
              issuer: 'https://example.com/café',
              jwks_uri: 'https://example.com/jwks',
            }),
          );

          result = await catchError(async () =>
            oauthProviderHttpClient.fetchMetadata(issuerFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call fetch() once', () => {
          expect(fetchMock).toHaveBeenCalledTimes(1);
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty(
            'message',
            `${issuerFixture}/.well-known/openid-configuration names another issuer`,
          );
        });
      });
    });
  });

  describe('.fetchKeySet', () => {
    describe('having a jwks uri', () => {
      let jwksUriFixture: string;

      beforeAll(() => {
        jwksUriFixture = UserFixtures.anyJwksUri;
      });

      describe('when called, and the key set answers 200 with "keys"', () => {
        let fetchedAtFixture: number;
        let keysFixture: Record<string, unknown>[];
        let result: unknown;

        beforeAll(async () => {
          fetchedAtFixture = 1_700_000_000_000;
          keysFixture = [
            {
              alg: 'RS256',
              e: 'AQAB',
              kid: 'key-1',
              kty: 'RSA',
              n: 'modulus',
              use: 'sig',
            },
          ];

          fetchMock.mockResolvedValueOnce(
            buildJsonResponse({
              keys: keysFixture,
            }),
          );

          const dateNowSpy: MockInstance<() => number> = vitest
            .spyOn(Date, 'now')
            .mockReturnValue(fetchedAtFixture);

          try {
            result = await oauthProviderHttpClient.fetchKeySet(jwksUriFixture);
          } finally {
            dateNowSpy.mockRestore();
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call fetch() with the jwks uri', () => {
          expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
            jwksUriFixture,
            EXPECTED_REQUEST_INIT,
          );
        });

        it('should return OAuthProviderKeySet', () => {
          const expected: OAuthProviderKeySet = {
            fetchedAt: fetchedAtFixture,
            keys: keysFixture,
          };

          expect(result).toStrictEqual(expected);
        });
      });

      describe('when called, and the key set answers 500', () => {
        let result: unknown;

        beforeAll(async () => {
          fetchMock.mockResolvedValueOnce(
            new Response('Internal Server Error', {
              status: 500,
            }),
          );

          result = await catchError(async () =>
            oauthProviderHttpClient.fetchKeySet(jwksUriFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call fetch() once', () => {
          expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
            jwksUriFixture,
            EXPECTED_REQUEST_INIT,
          );
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty(
            'message',
            `${jwksUriFixture} answered 500`,
          );
        });
      });

      describe('when called, and the key set answers 200 without "keys"', () => {
        let result: unknown;

        beforeAll(async () => {
          fetchMock.mockResolvedValueOnce(buildJsonResponse({}));

          result = await catchError(async () =>
            oauthProviderHttpClient.fetchKeySet(jwksUriFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call fetch() once', () => {
          expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
            jwksUriFixture,
            EXPECTED_REQUEST_INIT,
          );
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty(
            'message',
            `${jwksUriFixture} has no "keys" array`,
          );
        });
      });

      describe('when called, and fetch() rejects with a timeout', () => {
        let timeoutErrorFixture: DOMException;
        let result: unknown;

        beforeAll(async () => {
          timeoutErrorFixture = new DOMException(
            'The operation was aborted due to timeout',
            'TimeoutError',
          );

          fetchMock.mockRejectedValueOnce(timeoutErrorFixture);

          result = await catchError(async () =>
            oauthProviderHttpClient.fetchKeySet(jwksUriFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call fetch() once', () => {
          expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
            jwksUriFixture,
            EXPECTED_REQUEST_INIT,
          );
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty('cause', timeoutErrorFixture);
        });
      });
    });
  });
});
