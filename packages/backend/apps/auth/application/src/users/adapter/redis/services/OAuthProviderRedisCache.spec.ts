import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type RedisClientType } from 'redis';

import { UserFixtures } from '../../../application/fixtures/UserFixtures.js';
import { OAuthKeySetRefreshStoreUnavailableError } from '../../../application/models/OAuthKeySetRefreshStoreUnavailableError.js';
import { type OAuthProviderKeySet } from '../../oauth/models/OAuthProviderKeySet.js';
import { type OAuthProviderMetadata } from '../../oauth/models/OAuthProviderMetadata.js';
import { OAuthProviderRedisCache } from './OAuthProviderRedisCache.js';

const REDIS_CALL_TIMEOUT_MS: number = 250;

function buildKeySetFixture(): OAuthProviderKeySet {
  return {
    fetchedAt: 1765584000000,
    keys: [
      {
        alg: 'RS256',
        e: 'AQAB',
        kid: 'key-1',
        kty: 'RSA',
        n: 'sXchDaQebHnPiGvyDOAT4saGEUetSyo9MKLOoWFsueri23bOdgWp4Dy1WlUzewbgBHod5pcM9H95GQRV3JDXboIRROSBigeC5yjU1hGzHHyXss8UDprecbAYxknTcQkhslANGRUZmdTOQ5qTRsLAt6BTYuyvVRdhS8exSZEy_c4gs_7svlJJQ4H9_NxsiIoLwAEk7-Q3UXERGYw_75IDrGA84-lA_-Ct4eTlXHBIY2EaV7t7LjJaynVJCpkv4LKjTTAumiGUIuQhrNhZLuF_RJLqHpM2kgWFLU7-VTdL1VbC2tejvcI2BlMkEpk1BzBZI0KQB0GaDWFLN-aEAw3vRw',
        use: 'sig',
      },
    ],
  };
}

function buildMetadataFixture(): OAuthProviderMetadata {
  return {
    issuer: UserFixtures.anyIssuer,
    jwksUri: UserFixtures.anyJwksUri,
  };
}

async function buildPendingPromise<T>(): Promise<T> {
  return new Promise<T>(() => undefined);
}

describe(OAuthProviderRedisCache, () => {
  let redisClientMock: Mocked<Pick<RedisClientType, 'get' | 'set'>>;
  let oauthProviderRedisCache: OAuthProviderRedisCache;

  beforeAll(() => {
    redisClientMock = {
      get: vitest.fn(),
      set: vitest.fn(),
    };

    oauthProviderRedisCache = new OAuthProviderRedisCache(
      redisClientMock as unknown as RedisClientType,
    );
  });

  describe('.claimKeySetRefresh', () => {
    let jwksUriFixture: string;

    beforeAll(() => {
      jwksUriFixture = UserFixtures.anyJwksUri;
    });

    describe('when called, and redisClient.set() answers OK', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.set.mockResolvedValueOnce('OK');

        result =
          await oauthProviderRedisCache.claimKeySetRefresh(jwksUriFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call redisClient.set() with NX and a 30 second expiry', () => {
        expect(redisClientMock.set).toHaveBeenCalledExactlyOnceWith(
          `auth:oauth:jwks-refresh:${jwksUriFixture}`,
          '1',
          {
            condition: 'NX',
            expiration: {
              type: 'PX',
              value: 30_000,
            },
          },
        );
      });

      it('should return true', () => {
        expect(result).toBe(true);
      });
    });

    describe('when called, and redisClient.set() answers null', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.set.mockResolvedValueOnce(null);

        result =
          await oauthProviderRedisCache.claimKeySetRefresh(jwksUriFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return false', () => {
        expect(result).toBe(false);
      });
    });

    describe('when called, and redisClient.set() rejects', () => {
      let errorFixture: Error;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = new Error('Redis is down');

        redisClientMock.set.mockRejectedValueOnce(errorFixture);

        try {
          await oauthProviderRedisCache.claimKeySetRefresh(jwksUriFixture);
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw an OAuthKeySetRefreshStoreUnavailableError', () => {
        expect(result).toBeInstanceOf(OAuthKeySetRefreshStoreUnavailableError);
        expect(result).toHaveProperty('cause', errorFixture);
      });
    });

    describe('when called, and redisClient.set() does not settle within 250 ms', () => {
      let result: unknown;

      beforeAll(async () => {
        vitest.useFakeTimers();

        redisClientMock.set.mockReturnValueOnce(
          buildPendingPromise<string | null>(),
        );

        const resultPromise: Promise<unknown> = oauthProviderRedisCache
          .claimKeySetRefresh(jwksUriFixture)
          .catch((error: unknown): unknown => error);

        await vitest.advanceTimersByTimeAsync(REDIS_CALL_TIMEOUT_MS);

        result = await resultPromise;
      });

      afterAll(() => {
        vitest.useRealTimers();
        vitest.clearAllMocks();
      });

      it('should throw an OAuthKeySetRefreshStoreUnavailableError', () => {
        expect(result).toBeInstanceOf(OAuthKeySetRefreshStoreUnavailableError);
        expect(result).toHaveProperty(
          'cause',
          new Error('Redis call timed out'),
        );
      });
    });
  });

  describe('.getMetadata', () => {
    let issuerFixture: string;

    beforeAll(() => {
      issuerFixture = UserFixtures.anyIssuer;
    });

    describe('when called, and redisClient.get() resolves stored metadata', () => {
      let metadataFixture: OAuthProviderMetadata;
      let pendingTimers: number;
      let result: unknown;

      beforeAll(async () => {
        vitest.useFakeTimers();

        metadataFixture = buildMetadataFixture();

        redisClientMock.get.mockResolvedValueOnce(
          JSON.stringify(metadataFixture),
        );

        result = await oauthProviderRedisCache.getMetadata(issuerFixture);

        pendingTimers = vitest.getTimerCount();
      });

      afterAll(() => {
        vitest.useRealTimers();
        vitest.clearAllMocks();
      });

      it('should call redisClient.get()', () => {
        expect(redisClientMock.get).toHaveBeenCalledExactlyOnceWith(
          `auth:oauth:metadata:${issuerFixture}`,
        );
      });

      it('should clear the timeout', () => {
        expect(pendingTimers).toBe(0);
      });

      it('should return the metadata', () => {
        expect(result).toStrictEqual(metadataFixture);
      });
    });

    describe('when called, and redisClient.get() resolves null', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.get.mockResolvedValueOnce(null);

        result = await oauthProviderRedisCache.getMetadata(issuerFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and redisClient.get() rejects', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.get.mockRejectedValueOnce(new Error('Redis is down'));

        result = await oauthProviderRedisCache.getMetadata(issuerFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and redisClient.get() does not settle within 250 ms', () => {
      let result: unknown;

      beforeAll(async () => {
        vitest.useFakeTimers();

        redisClientMock.get.mockReturnValueOnce(
          buildPendingPromise<string | null>(),
        );

        const resultPromise: Promise<OAuthProviderMetadata | undefined> =
          oauthProviderRedisCache.getMetadata(issuerFixture);

        await vitest.advanceTimersByTimeAsync(REDIS_CALL_TIMEOUT_MS);

        result = await resultPromise;
      });

      afterAll(() => {
        vitest.useRealTimers();
        vitest.clearAllMocks();
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and redisClient.get() resolves malformed JSON', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.get.mockResolvedValueOnce('{"issuer":');

        result = await oauthProviderRedisCache.getMetadata(issuerFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and redisClient.get() resolves JSON that is not an object', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.get.mockResolvedValueOnce(
          JSON.stringify(UserFixtures.anyJwksUri),
        );

        result = await oauthProviderRedisCache.getMetadata(issuerFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and redisClient.get() resolves JSON with a non-string jwksUri', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.get.mockResolvedValueOnce(
          JSON.stringify({
            issuer: issuerFixture,
            jwksUri: 42,
          }),
        );

        result = await oauthProviderRedisCache.getMetadata(issuerFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and redisClient.get() resolves JSON with another issuer', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.get.mockResolvedValueOnce(
          JSON.stringify({
            ...buildMetadataFixture(),
            issuer: 'https://example.com',
          }),
        );

        result = await oauthProviderRedisCache.getMetadata(issuerFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });

  describe('.getKeySet', () => {
    let jwksUriFixture: string;

    beforeAll(() => {
      jwksUriFixture = UserFixtures.anyJwksUri;
    });

    describe('when called, and redisClient.get() resolves a stored key set', () => {
      let keySetFixture: OAuthProviderKeySet;
      let result: unknown;

      beforeAll(async () => {
        keySetFixture = buildKeySetFixture();

        redisClientMock.get.mockResolvedValueOnce(
          JSON.stringify(keySetFixture),
        );

        result = await oauthProviderRedisCache.getKeySet(jwksUriFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call redisClient.get()', () => {
        expect(redisClientMock.get).toHaveBeenCalledExactlyOnceWith(
          `auth:oauth:jwks:${jwksUriFixture}`,
        );
      });

      it('should return the key set', () => {
        expect(result).toStrictEqual(keySetFixture);
      });
    });

    describe('when called, and redisClient.get() resolves null', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.get.mockResolvedValueOnce(null);

        result = await oauthProviderRedisCache.getKeySet(jwksUriFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and redisClient.get() rejects', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.get.mockRejectedValueOnce(new Error('Redis is down'));

        result = await oauthProviderRedisCache.getKeySet(jwksUriFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and redisClient.get() does not settle within 250 ms', () => {
      let result: unknown;

      beforeAll(async () => {
        vitest.useFakeTimers();

        redisClientMock.get.mockReturnValueOnce(
          buildPendingPromise<string | null>(),
        );

        const resultPromise: Promise<OAuthProviderKeySet | undefined> =
          oauthProviderRedisCache.getKeySet(jwksUriFixture);

        await vitest.advanceTimersByTimeAsync(REDIS_CALL_TIMEOUT_MS);

        result = await resultPromise;
      });

      afterAll(() => {
        vitest.useRealTimers();
        vitest.clearAllMocks();
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and redisClient.get() resolves malformed JSON', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.get.mockResolvedValueOnce('{"fetchedAt":');

        result = await oauthProviderRedisCache.getKeySet(jwksUriFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and redisClient.get() resolves JSON that is not an object', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.get.mockResolvedValueOnce('null');

        result = await oauthProviderRedisCache.getKeySet(jwksUriFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and redisClient.get() resolves JSON with a non-number fetchedAt', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.get.mockResolvedValueOnce(
          JSON.stringify({
            ...buildKeySetFixture(),
            fetchedAt: '1765584000000',
          }),
        );

        result = await oauthProviderRedisCache.getKeySet(jwksUriFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and redisClient.get() resolves JSON with keys that are not objects', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.get.mockResolvedValueOnce(
          JSON.stringify({
            fetchedAt: buildKeySetFixture().fetchedAt,
            keys: ['key-1'],
          }),
        );

        result = await oauthProviderRedisCache.getKeySet(jwksUriFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });

  describe('.setMetadata', () => {
    let issuerFixture: string;
    let metadataFixture: OAuthProviderMetadata;

    beforeAll(() => {
      issuerFixture = UserFixtures.anyIssuer;
      metadataFixture = buildMetadataFixture();
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.set.mockResolvedValueOnce('OK');

        result = await oauthProviderRedisCache.setMetadata(
          issuerFixture,
          metadataFixture,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call redisClient.set()', () => {
        expect(redisClientMock.set).toHaveBeenCalledExactlyOnceWith(
          `auth:oauth:metadata:${issuerFixture}`,
          JSON.stringify({
            issuer: metadataFixture.issuer,
            jwksUri: metadataFixture.jwksUri,
          }),
          {
            expiration: {
              type: 'EX',
              value: 86400,
            },
          },
        );
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and redisClient.set() rejects', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.set.mockRejectedValueOnce(new Error('Redis is down'));

        result = await oauthProviderRedisCache.setMetadata(
          issuerFixture,
          metadataFixture,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and redisClient.set() does not settle within 250 ms', () => {
      let result: unknown;

      beforeAll(async () => {
        vitest.useFakeTimers();

        redisClientMock.set.mockReturnValueOnce(
          buildPendingPromise<string | null>(),
        );

        const resultPromise: Promise<void> =
          oauthProviderRedisCache.setMetadata(issuerFixture, metadataFixture);

        await vitest.advanceTimersByTimeAsync(REDIS_CALL_TIMEOUT_MS);

        result = await resultPromise;
      });

      afterAll(() => {
        vitest.useRealTimers();
        vitest.clearAllMocks();
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });

  describe('.setKeySet', () => {
    let jwksUriFixture: string;
    let keySetFixture: OAuthProviderKeySet;

    beforeAll(() => {
      jwksUriFixture = UserFixtures.anyJwksUri;
      keySetFixture = buildKeySetFixture();
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.set.mockResolvedValueOnce('OK');

        result = await oauthProviderRedisCache.setKeySet(
          jwksUriFixture,
          keySetFixture,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call redisClient.set()', () => {
        expect(redisClientMock.set).toHaveBeenCalledExactlyOnceWith(
          `auth:oauth:jwks:${jwksUriFixture}`,
          JSON.stringify({
            fetchedAt: keySetFixture.fetchedAt,
            keys: keySetFixture.keys,
          }),
          {
            expiration: {
              type: 'EX',
              value: 3600,
            },
          },
        );
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and redisClient.set() rejects', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.set.mockRejectedValueOnce(new Error('Redis is down'));

        result = await oauthProviderRedisCache.setKeySet(
          jwksUriFixture,
          keySetFixture,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and redisClient.set() does not settle within 250 ms', () => {
      let result: unknown;

      beforeAll(async () => {
        vitest.useFakeTimers();

        redisClientMock.set.mockReturnValueOnce(
          buildPendingPromise<string | null>(),
        );

        const resultPromise: Promise<void> = oauthProviderRedisCache.setKeySet(
          jwksUriFixture,
          keySetFixture,
        );

        await vitest.advanceTimersByTimeAsync(REDIS_CALL_TIMEOUT_MS);

        result = await resultPromise;
      });

      afterAll(() => {
        vitest.useRealTimers();
        vitest.clearAllMocks();
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });
});
