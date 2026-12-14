import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { createHmac } from 'node:crypto';

import {
  errors,
  exportJWK,
  type GenerateKeyPairResult,
  generateKeyPair,
  type JWTPayload,
  SignJWT,
} from 'jose';

import { EnvironmentFixtures } from '../../../../env/application/fixtures/EnvironmentFixtures.js';
import { type Environment } from '../../../../env/application/models/Environment.js';
import { type EnvironmentService } from '../../../../env/application/services/EnvironmentService.js';
import { UserFixtures } from '../../../application/fixtures/UserFixtures.js';
import { type OAuthIdTokenClaims } from '../../../application/models/OAuthIdTokenClaims.js';
import { OAuthKeySetRefreshStoreUnavailableError } from '../../../application/models/OAuthKeySetRefreshStoreUnavailableError.js';
import { OAuthProviderError } from '../../../application/models/OAuthProviderError.js';
import { type OAuthProviderHttpClient } from '../../http/services/OAuthProviderHttpClient.js';
import { type OAuthProviderKeySet } from '../../oauth/models/OAuthProviderKeySet.js';
import { type OAuthProviderMetadata } from '../../oauth/models/OAuthProviderMetadata.js';
import { type OAuthProviderRedisCache } from '../../redis/services/OAuthProviderRedisCache.js';
import { OAuthIdTokenJoseAdapter } from './OAuthIdTokenJoseAdapter.js';

const ALGORITHM: string = 'RS256';
const CURRENT_KEY_ID: string = 'key-1';
const OTHER_CLIENT_ID: string = 'other-client';
const ROTATED_KEY_ID: string = 'key-2';
const SECONDS_PER_HOUR: number = 3600;

async function buildPublicJwk(
  keyPair: GenerateKeyPairResult,
  kid: string,
): Promise<Record<string, unknown>> {
  return {
    ...(await exportJWK(keyPair.publicKey)),
    alg: ALGORITHM,
    kid,
    use: 'sig',
  };
}

async function catchError(run: () => Promise<unknown>): Promise<unknown> {
  try {
    await run();
  } catch (error: unknown) {
    return error;
  }

  throw new Error('Expected an error');
}

function encodeSegment(value: unknown): string {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

function getNowSeconds(): number {
  return Math.floor(Date.now() / 1000);
}

function buildPayload(overrides: JWTPayload = {}): JWTPayload {
  const nowSeconds: number = getNowSeconds();
  const claims: OAuthIdTokenClaims = UserFixtures.anyIdTokenClaims;

  return {
    aud: UserFixtures.anyClientId,
    email: claims.email,
    email_verified: claims.emailVerified,
    exp: claims.expiresAt,
    iat: nowSeconds,
    iss: claims.issuer,
    nonce: claims.nonce,
    sub: claims.subject,
    ...overrides,
  };
}

function buildPayloadWithout(claim: 'email' | 'exp' | 'iat'): JWTPayload {
  return Object.fromEntries(
    Object.entries(buildPayload()).filter(
      ([key]: [string, unknown]): boolean => key !== claim,
    ),
  );
}

async function signIdToken(
  payload: JWTPayload,
  keyPair: GenerateKeyPairResult,
  kid: string = CURRENT_KEY_ID,
): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({
      alg: ALGORITHM,
      kid,
      typ: 'JWT',
    })
    .sign(keyPair.privateKey);
}

describe(OAuthIdTokenJoseAdapter, () => {
  let attackerKeyPair: GenerateKeyPairResult;
  let currentKeyPair: GenerateKeyPairResult;
  let currentPublicJwk: Record<string, unknown>;
  let environmentFixture: Environment;
  let metadataFixture: OAuthProviderMetadata;
  let rotatedKeyPair: GenerateKeyPairResult;
  let rotatedPublicJwk: Record<string, unknown>;

  let environmentServiceMock: Mocked<Pick<EnvironmentService, 'get'>>;
  let oauthProviderHttpClientMock: Mocked<
    Pick<OAuthProviderHttpClient, 'fetchKeySet' | 'fetchMetadata'>
  >;
  let oauthProviderRedisCacheMock: Mocked<
    Pick<
      OAuthProviderRedisCache,
      | 'claimKeySetRefresh'
      | 'getKeySet'
      | 'getMetadata'
      | 'setKeySet'
      | 'setMetadata'
    >
  >;
  let oauthIdTokenJoseAdapter: OAuthIdTokenJoseAdapter;

  function buildOAuthIdTokenJoseAdapter(): OAuthIdTokenJoseAdapter {
    return new OAuthIdTokenJoseAdapter(
      environmentServiceMock as unknown as EnvironmentService,
      oauthProviderHttpClientMock as unknown as OAuthProviderHttpClient,
      oauthProviderRedisCacheMock as unknown as OAuthProviderRedisCache,
    );
  }

  function mockCachedDocuments(fetchedAt: number = Date.now()): void {
    oauthProviderRedisCacheMock.getMetadata.mockResolvedValueOnce(
      metadataFixture,
    );
    oauthProviderRedisCacheMock.getKeySet.mockResolvedValueOnce({
      fetchedAt,
      keys: [currentPublicJwk],
    });
  }

  beforeAll(async () => {
    [attackerKeyPair, currentKeyPair, rotatedKeyPair] = await Promise.all([
      generateKeyPair(ALGORITHM, { extractable: true }),
      generateKeyPair(ALGORITHM, { extractable: true }),
      generateKeyPair(ALGORITHM, { extractable: true }),
    ]);
    [currentPublicJwk, rotatedPublicJwk] = await Promise.all([
      buildPublicJwk(currentKeyPair, CURRENT_KEY_ID),
      buildPublicJwk(rotatedKeyPair, ROTATED_KEY_ID),
    ]);

    environmentFixture = EnvironmentFixtures.withOAuthIssuerGoogle;
    metadataFixture = {
      issuer: UserFixtures.anyIssuer,
      jwksUri: UserFixtures.anyJwksUri,
    };

    environmentServiceMock = {
      get: vitest.fn(),
    };
    oauthProviderHttpClientMock = {
      fetchKeySet: vitest.fn(),
      fetchMetadata: vitest.fn(),
    };
    oauthProviderRedisCacheMock = {
      claimKeySetRefresh: vitest.fn(),
      getKeySet: vitest.fn(),
      getMetadata: vitest.fn(),
      setKeySet: vitest.fn(),
      setMetadata: vitest.fn(),
    };

    environmentServiceMock.get.mockReturnValue(environmentFixture);
    oauthProviderRedisCacheMock.claimKeySetRefresh.mockResolvedValue(true);
    oauthProviderRedisCacheMock.setKeySet.mockResolvedValue(undefined);
    oauthProviderRedisCacheMock.setMetadata.mockResolvedValue(undefined);

    oauthIdTokenJoseAdapter = buildOAuthIdTokenJoseAdapter();
  });

  describe('.verify', () => {
    describe('having an ID token with an http issuer', () => {
      let idTokenFixture: string;

      beforeAll(async () => {
        idTokenFixture = await signIdToken(
          buildPayload({ iss: 'http://accounts.google.com' }),
          currentKeyPair,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await catchError(async () =>
            oauthIdTokenJoseAdapter.verify(idTokenFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call oauthProviderRedisCache.getMetadata()', () => {
          expect(
            oauthProviderRedisCacheMock.getMetadata,
          ).not.toHaveBeenCalled();
        });

        it('should not call oauthProviderHttpClient.fetchMetadata()', () => {
          expect(
            oauthProviderHttpClientMock.fetchMetadata,
          ).not.toHaveBeenCalled();
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty(
            'message',
            'ID token issuer is invalid',
          );
        });
      });
    });

    describe('having an ID token with an issuer with a query', () => {
      let idTokenFixture: string;

      beforeAll(async () => {
        idTokenFixture = await signIdToken(
          buildPayload({ iss: `${UserFixtures.anyIssuer}?tenant=1` }),
          currentKeyPair,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await catchError(async () =>
            oauthIdTokenJoseAdapter.verify(idTokenFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call oauthProviderRedisCache.getMetadata()', () => {
          expect(
            oauthProviderRedisCacheMock.getMetadata,
          ).not.toHaveBeenCalled();
        });

        it('should not call oauthProviderHttpClient.fetchMetadata()', () => {
          expect(
            oauthProviderHttpClientMock.fetchMetadata,
          ).not.toHaveBeenCalled();
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty(
            'message',
            'ID token issuer is invalid',
          );
        });
      });
    });

    describe('having an ID token with an issuer with a fragment', () => {
      let idTokenFixture: string;

      beforeAll(async () => {
        idTokenFixture = await signIdToken(
          buildPayload({ iss: `${UserFixtures.anyIssuer}#tenant` }),
          currentKeyPair,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await catchError(async () =>
            oauthIdTokenJoseAdapter.verify(idTokenFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call oauthProviderRedisCache.getMetadata()', () => {
          expect(
            oauthProviderRedisCacheMock.getMetadata,
          ).not.toHaveBeenCalled();
        });

        it('should not call oauthProviderHttpClient.fetchMetadata()', () => {
          expect(
            oauthProviderHttpClientMock.fetchMetadata,
          ).not.toHaveBeenCalled();
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty(
            'message',
            'ID token issuer is invalid',
          );
        });
      });
    });

    describe('having an ID token with an issuer in a different case', () => {
      let idTokenFixture: string;

      beforeAll(async () => {
        idTokenFixture = await signIdToken(
          buildPayload({ iss: 'https://Accounts.Google.com' }),
          currentKeyPair,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await catchError(async () =>
            oauthIdTokenJoseAdapter.verify(idTokenFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call oauthProviderRedisCache.getMetadata()', () => {
          expect(
            oauthProviderRedisCacheMock.getMetadata,
          ).not.toHaveBeenCalled();
        });

        it('should not call oauthProviderHttpClient.fetchMetadata()', () => {
          expect(
            oauthProviderHttpClientMock.fetchMetadata,
          ).not.toHaveBeenCalled();
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty(
            'message',
            'ID token issuer is not configured',
          );
        });
      });
    });

    describe('having an ID token with an unconfigured issuer', () => {
      let idTokenFixture: string;

      beforeAll(async () => {
        idTokenFixture = await signIdToken(
          buildPayload({ iss: 'https://login.example.com' }),
          currentKeyPair,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await catchError(async () =>
            oauthIdTokenJoseAdapter.verify(idTokenFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call environmentService.get()', () => {
          expect(environmentServiceMock.get).toHaveBeenCalledExactlyOnceWith();
        });

        it('should not call oauthProviderRedisCache.getMetadata()', () => {
          expect(
            oauthProviderRedisCacheMock.getMetadata,
          ).not.toHaveBeenCalled();
        });

        it('should not call oauthProviderHttpClient.fetchMetadata()', () => {
          expect(
            oauthProviderHttpClientMock.fetchMetadata,
          ).not.toHaveBeenCalled();
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty(
            'message',
            'ID token issuer is not configured',
          );
        });
      });
    });

    describe('having a malformed ID token', () => {
      let idTokenFixture: string;

      beforeAll(() => {
        idTokenFixture = 'not-a-jwt';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await catchError(async () =>
            oauthIdTokenJoseAdapter.verify(idTokenFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call oauthProviderRedisCache.getMetadata()', () => {
          expect(
            oauthProviderRedisCacheMock.getMetadata,
          ).not.toHaveBeenCalled();
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty('cause', expect.any(errors.JWTInvalid));
        });
      });
    });

    describe('having a valid ID token', () => {
      let idTokenFixture: string;

      beforeAll(async () => {
        idTokenFixture = await signIdToken(buildPayload(), currentKeyPair);
      });

      describe('when called, and the cache has both documents', () => {
        let result: unknown;

        beforeAll(async () => {
          mockCachedDocuments();

          result = await oauthIdTokenJoseAdapter.verify(idTokenFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call oauthProviderRedisCache.getMetadata()', () => {
          expect(
            oauthProviderRedisCacheMock.getMetadata,
          ).toHaveBeenCalledExactlyOnceWith(UserFixtures.anyIssuer);
        });

        it('should call oauthProviderRedisCache.getKeySet()', () => {
          expect(
            oauthProviderRedisCacheMock.getKeySet,
          ).toHaveBeenCalledExactlyOnceWith(UserFixtures.anyJwksUri);
        });

        it('should not call oauthProviderHttpClient.fetchMetadata()', () => {
          expect(
            oauthProviderHttpClientMock.fetchMetadata,
          ).not.toHaveBeenCalled();
        });

        it('should not call oauthProviderHttpClient.fetchKeySet()', () => {
          expect(
            oauthProviderHttpClientMock.fetchKeySet,
          ).not.toHaveBeenCalled();
        });

        it('should not call oauthProviderRedisCache.setMetadata()', () => {
          expect(
            oauthProviderRedisCacheMock.setMetadata,
          ).not.toHaveBeenCalled();
        });

        it('should not call oauthProviderRedisCache.setKeySet()', () => {
          expect(oauthProviderRedisCacheMock.setKeySet).not.toHaveBeenCalled();
        });

        it('should return OAuthIdTokenClaims', () => {
          expect(result).toStrictEqual(UserFixtures.anyIdTokenClaims);
        });
      });

      describe('when called, and the cache has neither document', () => {
        let keySetFixture: OAuthProviderKeySet;
        let result: unknown;

        beforeAll(async () => {
          keySetFixture = {
            fetchedAt: Date.now(),
            keys: [currentPublicJwk],
          };

          oauthProviderRedisCacheMock.getMetadata.mockResolvedValueOnce(
            undefined,
          );
          oauthProviderRedisCacheMock.getKeySet.mockResolvedValueOnce(
            undefined,
          );
          oauthProviderHttpClientMock.fetchMetadata.mockResolvedValueOnce(
            metadataFixture,
          );
          oauthProviderHttpClientMock.fetchKeySet.mockResolvedValueOnce(
            keySetFixture,
          );

          result = await oauthIdTokenJoseAdapter.verify(idTokenFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call oauthProviderHttpClient.fetchMetadata()', () => {
          expect(
            oauthProviderHttpClientMock.fetchMetadata,
          ).toHaveBeenCalledExactlyOnceWith(UserFixtures.anyIssuer);
        });

        it('should call oauthProviderRedisCache.setMetadata()', () => {
          expect(
            oauthProviderRedisCacheMock.setMetadata,
          ).toHaveBeenCalledExactlyOnceWith(
            UserFixtures.anyIssuer,
            metadataFixture,
          );
        });

        it('should call oauthProviderHttpClient.fetchKeySet()', () => {
          expect(
            oauthProviderHttpClientMock.fetchKeySet,
          ).toHaveBeenCalledExactlyOnceWith(UserFixtures.anyJwksUri);
        });

        it('should call oauthProviderRedisCache.setKeySet()', () => {
          expect(
            oauthProviderRedisCacheMock.setKeySet,
          ).toHaveBeenCalledExactlyOnceWith(
            UserFixtures.anyJwksUri,
            keySetFixture,
          );
        });

        it('should return OAuthIdTokenClaims', () => {
          expect(result).toStrictEqual(UserFixtures.anyIdTokenClaims);
        });
      });

      describe('when called, and the cache is unavailable', () => {
        let result: unknown;

        beforeAll(async () => {
          oauthIdTokenJoseAdapter = buildOAuthIdTokenJoseAdapter();

          oauthProviderRedisCacheMock.getMetadata.mockResolvedValueOnce(
            undefined,
          );
          oauthProviderRedisCacheMock.getKeySet.mockResolvedValueOnce(
            undefined,
          );
          oauthProviderHttpClientMock.fetchMetadata.mockResolvedValueOnce(
            metadataFixture,
          );
          oauthProviderHttpClientMock.fetchKeySet.mockResolvedValueOnce({
            fetchedAt: Date.now(),
            keys: [currentPublicJwk],
          });

          result = await oauthIdTokenJoseAdapter.verify(idTokenFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call oauthProviderHttpClient.fetchMetadata()', () => {
          expect(
            oauthProviderHttpClientMock.fetchMetadata,
          ).toHaveBeenCalledExactlyOnceWith(UserFixtures.anyIssuer);
        });

        it('should call oauthProviderHttpClient.fetchKeySet()', () => {
          expect(
            oauthProviderHttpClientMock.fetchKeySet,
          ).toHaveBeenCalledExactlyOnceWith(UserFixtures.anyJwksUri);
        });

        it('should return OAuthIdTokenClaims', () => {
          expect(result).toStrictEqual(UserFixtures.anyIdTokenClaims);
        });
      });

      describe('when called, and oauthProviderHttpClient.fetchMetadata() throws an OAuthProviderError', () => {
        let oauthProviderErrorFixture: OAuthProviderError;
        let result: unknown;

        beforeAll(async () => {
          oauthProviderErrorFixture = new OAuthProviderError(
            'https://accounts.google.com/.well-known/openid-configuration could not be read',
          );

          oauthProviderRedisCacheMock.getMetadata.mockResolvedValueOnce(
            undefined,
          );
          oauthProviderHttpClientMock.fetchMetadata.mockRejectedValueOnce(
            oauthProviderErrorFixture,
          );

          result = await catchError(async () =>
            oauthIdTokenJoseAdapter.verify(idTokenFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call oauthProviderRedisCache.setMetadata()', () => {
          expect(
            oauthProviderRedisCacheMock.setMetadata,
          ).not.toHaveBeenCalled();
        });

        it('should throw the OAuthProviderError', () => {
          expect(result).toBe(oauthProviderErrorFixture);
        });
      });
    });

    describe('having an ID token signed by another key with a known key id', () => {
      let idTokenFixture: string;

      beforeAll(async () => {
        idTokenFixture = await signIdToken(buildPayload(), attackerKeyPair);
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          mockCachedDocuments();

          result = await catchError(async () =>
            oauthIdTokenJoseAdapter.verify(idTokenFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call oauthProviderHttpClient.fetchKeySet()', () => {
          expect(
            oauthProviderHttpClientMock.fetchKeySet,
          ).not.toHaveBeenCalled();
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty(
            'cause',
            expect.any(errors.JWSSignatureVerificationFailed),
          );
        });
      });
    });

    describe('having an ID token signed with HS256', () => {
      let idTokenFixture: string;

      beforeAll(() => {
        const signingInput: string = `${encodeSegment({
          alg: 'HS256',
          kid: CURRENT_KEY_ID,
          typ: 'JWT',
        })}.${encodeSegment(buildPayload())}`;
        const signature: string = createHmac('sha256', 'shared-secret')
          .update(signingInput)
          .digest('base64url');

        idTokenFixture = `${signingInput}.${signature}`;
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          mockCachedDocuments();

          result = await catchError(async () =>
            oauthIdTokenJoseAdapter.verify(idTokenFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty(
            'cause',
            expect.any(errors.JOSEAlgNotAllowed),
          );
        });
      });
    });

    describe('having an unsecured ID token with alg "none"', () => {
      let idTokenFixture: string;

      beforeAll(() => {
        idTokenFixture = `${encodeSegment({
          alg: 'none',
          typ: 'JWT',
        })}.${encodeSegment(buildPayload())}.`;
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          mockCachedDocuments();

          result = await catchError(async () =>
            oauthIdTokenJoseAdapter.verify(idTokenFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty(
            'cause',
            expect.any(errors.JOSEAlgNotAllowed),
          );
        });
      });
    });

    describe('having an ID token with no "exp"', () => {
      let idTokenFixture: string;

      beforeAll(async () => {
        idTokenFixture = await signIdToken(
          buildPayloadWithout('exp'),
          currentKeyPair,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          mockCachedDocuments();

          result = await catchError(async () =>
            oauthIdTokenJoseAdapter.verify(idTokenFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty(
            'cause',
            expect.any(errors.JWTClaimValidationFailed),
          );
          expect(result).toHaveProperty('cause.claim', 'exp');
        });
      });
    });

    describe('having an ID token with no "iat"', () => {
      let idTokenFixture: string;

      beforeAll(async () => {
        idTokenFixture = await signIdToken(
          buildPayloadWithout('iat'),
          currentKeyPair,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          mockCachedDocuments();

          result = await catchError(async () =>
            oauthIdTokenJoseAdapter.verify(idTokenFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty(
            'cause',
            expect.any(errors.JWTClaimValidationFailed),
          );
          expect(result).toHaveProperty('cause.claim', 'iat');
        });
      });
    });

    describe('having an ID token expired 2 minutes ago', () => {
      let idTokenFixture: string;

      beforeAll(async () => {
        const nowSeconds: number = getNowSeconds();

        idTokenFixture = await signIdToken(
          buildPayload({
            exp: nowSeconds - 120,
            iat: nowSeconds - 120 - SECONDS_PER_HOUR,
          }),
          currentKeyPair,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          mockCachedDocuments();

          result = await catchError(async () =>
            oauthIdTokenJoseAdapter.verify(idTokenFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty('cause', expect.any(errors.JWTExpired));
        });
      });
    });

    describe('having an ID token expired 30 seconds ago', () => {
      let expiresAtFixture: number;
      let idTokenFixture: string;

      beforeAll(async () => {
        const nowSeconds: number = getNowSeconds();

        expiresAtFixture = nowSeconds - 30;

        idTokenFixture = await signIdToken(
          buildPayload({
            exp: expiresAtFixture,
            iat: nowSeconds - 30 - SECONDS_PER_HOUR,
          }),
          currentKeyPair,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          mockCachedDocuments();

          result = await oauthIdTokenJoseAdapter.verify(idTokenFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return OAuthIdTokenClaims', () => {
          expect(result).toStrictEqual({
            ...UserFixtures.anyIdTokenClaims,
            expiresAt: expiresAtFixture,
          });
        });
      });
    });

    describe('having an ID token with "nbf" 2 minutes ahead', () => {
      let idTokenFixture: string;

      beforeAll(async () => {
        idTokenFixture = await signIdToken(
          buildPayload({ nbf: getNowSeconds() + 120 }),
          currentKeyPair,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          mockCachedDocuments();

          result = await catchError(async () =>
            oauthIdTokenJoseAdapter.verify(idTokenFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty(
            'cause',
            expect.any(errors.JWTClaimValidationFailed),
          );
          expect(result).toHaveProperty('cause.claim', 'nbf');
        });
      });
    });

    describe('having an ID token with "aud" "other-client"', () => {
      let idTokenFixture: string;

      beforeAll(async () => {
        idTokenFixture = await signIdToken(
          buildPayload({ aud: OTHER_CLIENT_ID }),
          currentKeyPair,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          mockCachedDocuments();

          result = await catchError(async () =>
            oauthIdTokenJoseAdapter.verify(idTokenFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty(
            'cause',
            expect.any(errors.JWTClaimValidationFailed),
          );
          expect(result).toHaveProperty('cause.claim', 'aud');
        });
      });
    });

    describe('having an ID token with a single "aud" "our-client" and no "azp"', () => {
      let idTokenFixture: string;

      beforeAll(async () => {
        idTokenFixture = await signIdToken(
          buildPayload({ aud: UserFixtures.anyClientId }),
          currentKeyPair,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          mockCachedDocuments();

          result = await oauthIdTokenJoseAdapter.verify(idTokenFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return OAuthIdTokenClaims', () => {
          expect(result).toStrictEqual(UserFixtures.anyIdTokenClaims);
        });
      });
    });

    describe('having an ID token with an "aud" list and "azp" "our-client"', () => {
      let idTokenFixture: string;

      beforeAll(async () => {
        idTokenFixture = await signIdToken(
          buildPayload({
            aud: [UserFixtures.anyClientId, OTHER_CLIENT_ID],
            azp: UserFixtures.anyClientId,
          }),
          currentKeyPair,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          mockCachedDocuments();

          result = await oauthIdTokenJoseAdapter.verify(idTokenFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return OAuthIdTokenClaims', () => {
          expect(result).toStrictEqual(UserFixtures.anyIdTokenClaims);
        });
      });
    });

    describe('having an ID token with an "aud" list and no "azp"', () => {
      let idTokenFixture: string;

      beforeAll(async () => {
        idTokenFixture = await signIdToken(
          buildPayload({
            aud: [UserFixtures.anyClientId, OTHER_CLIENT_ID],
          }),
          currentKeyPair,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          mockCachedDocuments();

          result = await catchError(async () =>
            oauthIdTokenJoseAdapter.verify(idTokenFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty(
            'message',
            'ID token has several audiences and no azp',
          );
        });
      });
    });

    describe('having an ID token with an "aud" list and "azp" "other-client"', () => {
      let idTokenFixture: string;

      beforeAll(async () => {
        idTokenFixture = await signIdToken(
          buildPayload({
            aud: [UserFixtures.anyClientId, OTHER_CLIENT_ID],
            azp: OTHER_CLIENT_ID,
          }),
          currentKeyPair,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          mockCachedDocuments();

          result = await catchError(async () =>
            oauthIdTokenJoseAdapter.verify(idTokenFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty(
            'message',
            'ID token azp is another client',
          );
        });
      });
    });

    describe('having an ID token with a single "aud" and "azp" "other-client"', () => {
      let idTokenFixture: string;

      beforeAll(async () => {
        idTokenFixture = await signIdToken(
          buildPayload({
            aud: UserFixtures.anyClientId,
            azp: OTHER_CLIENT_ID,
          }),
          currentKeyPair,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          mockCachedDocuments();

          result = await catchError(async () =>
            oauthIdTokenJoseAdapter.verify(idTokenFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty(
            'message',
            'ID token azp is another client',
          );
        });
      });
    });

    describe('having an ID token signed with a key missing from the cached key set', () => {
      let idTokenFixture: string;

      beforeAll(async () => {
        idTokenFixture = await signIdToken(
          buildPayload(),
          rotatedKeyPair,
          ROTATED_KEY_ID,
        );
      });

      describe('when called, and the cached key set is 10 minutes old, and the fetched key set has the key', () => {
        let keySetFixture: OAuthProviderKeySet;
        let result: unknown;

        beforeAll(async () => {
          keySetFixture = {
            fetchedAt: Date.now(),
            keys: [currentPublicJwk, rotatedPublicJwk],
          };

          oauthIdTokenJoseAdapter = buildOAuthIdTokenJoseAdapter();

          mockCachedDocuments(Date.now() - 10 * 60 * 1000);
          oauthProviderHttpClientMock.fetchKeySet.mockResolvedValueOnce(
            keySetFixture,
          );

          result = await oauthIdTokenJoseAdapter.verify(idTokenFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call oauthProviderRedisCache.claimKeySetRefresh()', () => {
          expect(
            oauthProviderRedisCacheMock.claimKeySetRefresh,
          ).toHaveBeenCalledExactlyOnceWith(UserFixtures.anyJwksUri);
        });

        it('should call oauthProviderHttpClient.fetchKeySet()', () => {
          expect(
            oauthProviderHttpClientMock.fetchKeySet,
          ).toHaveBeenCalledExactlyOnceWith(UserFixtures.anyJwksUri);
        });

        it('should call oauthProviderRedisCache.setKeySet()', () => {
          expect(
            oauthProviderRedisCacheMock.setKeySet,
          ).toHaveBeenCalledExactlyOnceWith(
            UserFixtures.anyJwksUri,
            keySetFixture,
          );
        });

        it('should return OAuthIdTokenClaims', () => {
          expect(result).toStrictEqual(UserFixtures.anyIdTokenClaims);
        });
      });

      describe('when called, and the cached key set is 10 minutes old, and the fetched key set lacks the key', () => {
        let result: unknown;

        beforeAll(async () => {
          oauthIdTokenJoseAdapter = buildOAuthIdTokenJoseAdapter();

          mockCachedDocuments(Date.now() - 10 * 60 * 1000);
          oauthProviderHttpClientMock.fetchKeySet.mockResolvedValueOnce({
            fetchedAt: Date.now(),
            keys: [currentPublicJwk],
          });

          result = await catchError(async () =>
            oauthIdTokenJoseAdapter.verify(idTokenFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call oauthProviderHttpClient.fetchKeySet() once', () => {
          expect(
            oauthProviderHttpClientMock.fetchKeySet,
          ).toHaveBeenCalledExactlyOnceWith(UserFixtures.anyJwksUri);
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty(
            'cause',
            expect.any(errors.JWKSNoMatchingKey),
          );
        });
      });

      describe('when called, and the cached key set is 10 minutes old, and the refresh claim cannot be checked', () => {
        let errorFixture: OAuthKeySetRefreshStoreUnavailableError;
        let result: unknown;

        beforeAll(async () => {
          errorFixture = new OAuthKeySetRefreshStoreUnavailableError();

          oauthIdTokenJoseAdapter = buildOAuthIdTokenJoseAdapter();

          mockCachedDocuments(Date.now() - 10 * 60 * 1000);
          oauthProviderRedisCacheMock.claimKeySetRefresh.mockRejectedValueOnce(
            errorFixture,
          );

          result = await catchError(async () =>
            oauthIdTokenJoseAdapter.verify(idTokenFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call oauthProviderHttpClient.fetchKeySet()', () => {
          expect(
            oauthProviderHttpClientMock.fetchKeySet,
          ).not.toHaveBeenCalled();
        });

        it('should throw the OAuthKeySetRefreshStoreUnavailableError', () => {
          expect(result).toBe(errorFixture);
        });
      });

      describe('when called, and the cached key set is 5 seconds old', () => {
        let result: unknown;

        beforeAll(async () => {
          oauthIdTokenJoseAdapter = buildOAuthIdTokenJoseAdapter();

          mockCachedDocuments(Date.now() - 5 * 1000);

          result = await catchError(async () =>
            oauthIdTokenJoseAdapter.verify(idTokenFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call oauthProviderRedisCache.claimKeySetRefresh()', () => {
          expect(
            oauthProviderRedisCacheMock.claimKeySetRefresh,
          ).not.toHaveBeenCalled();
        });

        it('should not call oauthProviderHttpClient.fetchKeySet()', () => {
          expect(
            oauthProviderHttpClientMock.fetchKeySet,
          ).not.toHaveBeenCalled();
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty(
            'cause',
            expect.any(errors.JWKSNoMatchingKey),
          );
        });
      });

      describe('when called twice at once, and the cached key set is 10 minutes old, and the fetched key set has the key', () => {
        let keySetFixture: OAuthProviderKeySet;
        let results: unknown[];

        beforeAll(async () => {
          oauthIdTokenJoseAdapter = buildOAuthIdTokenJoseAdapter();
          keySetFixture = {
            fetchedAt: Date.now(),
            keys: [currentPublicJwk, rotatedPublicJwk],
          };

          mockCachedDocuments(Date.now() - 10 * 60 * 1000);
          mockCachedDocuments(Date.now() - 10 * 60 * 1000);
          oauthProviderHttpClientMock.fetchKeySet.mockResolvedValueOnce(
            keySetFixture,
          );

          results = await Promise.all([
            oauthIdTokenJoseAdapter.verify(idTokenFixture),
            oauthIdTokenJoseAdapter.verify(idTokenFixture),
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call oauthProviderRedisCache.claimKeySetRefresh() once', () => {
          expect(
            oauthProviderRedisCacheMock.claimKeySetRefresh,
          ).toHaveBeenCalledExactlyOnceWith(UserFixtures.anyJwksUri);
        });

        it('should call oauthProviderHttpClient.fetchKeySet() once', () => {
          expect(
            oauthProviderHttpClientMock.fetchKeySet,
          ).toHaveBeenCalledExactlyOnceWith(UserFixtures.anyJwksUri);
        });

        it('should return OAuthIdTokenClaims for both', () => {
          expect(results).toStrictEqual([
            UserFixtures.anyIdTokenClaims,
            UserFixtures.anyIdTokenClaims,
          ]);
        });
      });

      describe('when called, and the cached key set is 10 minutes old, and the refresh claim is refused', () => {
        let result: unknown;

        beforeAll(async () => {
          oauthIdTokenJoseAdapter = buildOAuthIdTokenJoseAdapter();

          mockCachedDocuments(Date.now() - 10 * 60 * 1000);
          oauthProviderRedisCacheMock.claimKeySetRefresh.mockResolvedValueOnce(
            false,
          );

          result = await catchError(async () =>
            oauthIdTokenJoseAdapter.verify(idTokenFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call oauthProviderHttpClient.fetchKeySet()', () => {
          expect(
            oauthProviderHttpClientMock.fetchKeySet,
          ).not.toHaveBeenCalled();
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty(
            'cause',
            expect.any(errors.JWKSNoMatchingKey),
          );
        });
      });

      describe('when called after a refresh whose cache write was lost, and the cached key set is 10 minutes old', () => {
        let result: unknown;

        beforeAll(async () => {
          oauthIdTokenJoseAdapter = buildOAuthIdTokenJoseAdapter();

          mockCachedDocuments(Date.now() - 10 * 60 * 1000);
          oauthProviderHttpClientMock.fetchKeySet.mockResolvedValueOnce({
            fetchedAt: Date.now(),
            keys: [currentPublicJwk, rotatedPublicJwk],
          });

          await oauthIdTokenJoseAdapter.verify(idTokenFixture);

          vitest.clearAllMocks();

          mockCachedDocuments(Date.now() - 10 * 60 * 1000);

          result = await oauthIdTokenJoseAdapter.verify(idTokenFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call oauthProviderHttpClient.fetchKeySet()', () => {
          expect(
            oauthProviderHttpClientMock.fetchKeySet,
          ).not.toHaveBeenCalled();
        });

        it('should return OAuthIdTokenClaims', () => {
          expect(result).toStrictEqual(UserFixtures.anyIdTokenClaims);
        });
      });

      describe('when called after a refresh the cache has since returned, and the cached key set is 10 minutes old', () => {
        let result: unknown;

        beforeAll(async () => {
          const refreshedKeySet: OAuthProviderKeySet = {
            fetchedAt: Date.now(),
            keys: [currentPublicJwk, rotatedPublicJwk],
          };

          oauthIdTokenJoseAdapter = buildOAuthIdTokenJoseAdapter();

          mockCachedDocuments(Date.now() - 10 * 60 * 1000);
          oauthProviderHttpClientMock.fetchKeySet.mockResolvedValueOnce(
            refreshedKeySet,
          );

          await oauthIdTokenJoseAdapter.verify(idTokenFixture);

          oauthProviderRedisCacheMock.getMetadata.mockResolvedValueOnce(
            metadataFixture,
          );
          oauthProviderRedisCacheMock.getKeySet.mockResolvedValueOnce(
            refreshedKeySet,
          );

          await oauthIdTokenJoseAdapter.verify(idTokenFixture);

          vitest.clearAllMocks();

          mockCachedDocuments(Date.now() - 10 * 60 * 1000);
          oauthProviderRedisCacheMock.claimKeySetRefresh.mockResolvedValueOnce(
            false,
          );

          result = await catchError(async () =>
            oauthIdTokenJoseAdapter.verify(idTokenFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call oauthProviderHttpClient.fetchKeySet()', () => {
          expect(
            oauthProviderHttpClientMock.fetchKeySet,
          ).not.toHaveBeenCalled();
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty(
            'cause',
            expect.any(errors.JWKSNoMatchingKey),
          );
        });
      });

      describe('when called after a refresh that fetched a key set 2 hours old, and the cache has no key set', () => {
        let result: unknown;

        beforeAll(async () => {
          oauthIdTokenJoseAdapter = buildOAuthIdTokenJoseAdapter();

          mockCachedDocuments(Date.now() - 10 * 60 * 1000);
          oauthProviderHttpClientMock.fetchKeySet.mockResolvedValueOnce({
            fetchedAt: Date.now() - 2 * 60 * 60 * 1000,
            keys: [currentPublicJwk, rotatedPublicJwk],
          });

          await oauthIdTokenJoseAdapter.verify(idTokenFixture);

          vitest.clearAllMocks();

          oauthProviderRedisCacheMock.getMetadata.mockResolvedValueOnce(
            metadataFixture,
          );
          oauthProviderRedisCacheMock.getKeySet.mockResolvedValueOnce(
            undefined,
          );
          oauthProviderHttpClientMock.fetchKeySet.mockResolvedValueOnce({
            fetchedAt: Date.now(),
            keys: [currentPublicJwk, rotatedPublicJwk],
          });

          result = await oauthIdTokenJoseAdapter.verify(idTokenFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call oauthProviderHttpClient.fetchKeySet()', () => {
          expect(
            oauthProviderHttpClientMock.fetchKeySet,
          ).toHaveBeenCalledExactlyOnceWith(UserFixtures.anyJwksUri);
        });

        it('should return OAuthIdTokenClaims', () => {
          expect(result).toStrictEqual(UserFixtures.anyIdTokenClaims);
        });
      });
    });

    describe('having an ID token with "email_verified" the string "true"', () => {
      let idTokenFixture: string;

      beforeAll(async () => {
        idTokenFixture = await signIdToken(
          buildPayload({ email_verified: 'true' }),
          currentKeyPair,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          mockCachedDocuments();

          result = await oauthIdTokenJoseAdapter.verify(idTokenFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return OAuthIdTokenClaims with emailVerified false', () => {
          expect(result).toStrictEqual(
            UserFixtures.withEmailVerifiedFalseIdTokenClaims,
          );
        });
      });
    });

    describe('having an ID token with no "nonce"', () => {
      let idTokenFixture: string;

      beforeAll(async () => {
        idTokenFixture = await signIdToken(
          buildPayload({ nonce: undefined }),
          currentKeyPair,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          mockCachedDocuments();

          result = await oauthIdTokenJoseAdapter.verify(idTokenFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return OAuthIdTokenClaims with nonce undefined', () => {
          expect(result).toStrictEqual({
            ...UserFixtures.anyIdTokenClaims,
            nonce: undefined,
          });
        });
      });
    });

    describe('having an ID token with a numeric "nonce"', () => {
      let idTokenFixture: string;

      beforeAll(async () => {
        idTokenFixture = await signIdToken(
          buildPayload({ nonce: 42 }),
          currentKeyPair,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          mockCachedDocuments();

          result = await oauthIdTokenJoseAdapter.verify(idTokenFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return OAuthIdTokenClaims with nonce undefined', () => {
          expect(result).toStrictEqual({
            ...UserFixtures.anyIdTokenClaims,
            nonce: undefined,
          });
        });
      });
    });

    describe('having an ID token with no "email"', () => {
      let idTokenFixture: string;

      beforeAll(async () => {
        idTokenFixture = await signIdToken(
          buildPayloadWithout('email'),
          currentKeyPair,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          mockCachedDocuments();

          result = await oauthIdTokenJoseAdapter.verify(idTokenFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return OAuthIdTokenClaims with email undefined', () => {
          expect(result).toStrictEqual(
            UserFixtures.withEmailUndefinedIdTokenClaims,
          );
        });
      });
    });

    describe('having an ID token with a 256-character "sub"', () => {
      let idTokenFixture: string;

      beforeAll(async () => {
        idTokenFixture = await signIdToken(
          buildPayload({ sub: '1'.repeat(256) }),
          currentKeyPair,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          mockCachedDocuments();

          result = await catchError(async () =>
            oauthIdTokenJoseAdapter.verify(idTokenFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty(
            'message',
            'ID token subject is invalid',
          );
        });
      });
    });

    describe('having an ID token with a non-ASCII "sub"', () => {
      let idTokenFixture: string;

      beforeAll(async () => {
        idTokenFixture = await signIdToken(
          buildPayload({ sub: 'subé' }),
          currentKeyPair,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          mockCachedDocuments();

          result = await catchError(async () =>
            oauthIdTokenJoseAdapter.verify(idTokenFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw an OAuthProviderError', () => {
          expect(result).toBeInstanceOf(OAuthProviderError);
          expect(result).toHaveProperty(
            'message',
            'ID token subject is invalid',
          );
        });
      });
    });

    describe('having an ID token with a 255-character "sub"', () => {
      let idTokenFixture: string;
      let subjectFixture: string;

      beforeAll(async () => {
        subjectFixture = '1'.repeat(255);
        idTokenFixture = await signIdToken(
          buildPayload({ sub: subjectFixture }),
          currentKeyPair,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          mockCachedDocuments();

          result = await oauthIdTokenJoseAdapter.verify(idTokenFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return OAuthIdTokenClaims', () => {
          const expected: OAuthIdTokenClaims = {
            ...UserFixtures.anyIdTokenClaims,
            subject: subjectFixture,
          };

          expect(result).toStrictEqual(expected);
        });
      });
    });
  });
});
