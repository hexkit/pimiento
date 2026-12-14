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
import { OAuthNonceStoreUnavailableError } from '../../../application/models/OAuthNonceStoreUnavailableError.js';
import { OAuthNonceRedisAdapter } from './OAuthNonceRedisAdapter.js';

const REDIS_CALL_TIMEOUT_MS: number = 250;

async function buildPendingPromise<T>(): Promise<T> {
  return new Promise<T>(() => undefined);
}

describe(OAuthNonceRedisAdapter, () => {
  let oauthNonceRedisAdapter: OAuthNonceRedisAdapter;
  let redisClientMock: Mocked<Pick<RedisClientType, 'set'>>;

  beforeAll(() => {
    redisClientMock = {
      set: vitest.fn(),
    };

    oauthNonceRedisAdapter = new OAuthNonceRedisAdapter(
      redisClientMock as unknown as RedisClientType,
    );
  });

  describe('.consume', () => {
    describe('when called, and redisClient.set() answers OK', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.set.mockResolvedValueOnce('OK');

        result = await oauthNonceRedisAdapter.consume(
          UserFixtures.anyIssuer,
          UserFixtures.anyNonce,
          UserFixtures.anyExpiresAt,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call redisClient.set() with NX and an expiry 60 seconds after the token', () => {
        expect(redisClientMock.set).toHaveBeenCalledExactlyOnceWith(
          `auth:oauth:nonce:${UserFixtures.anyIssuer}:${UserFixtures.anyNonce}`,
          '1',
          {
            condition: 'NX',
            expiration: {
              type: 'PXAT',
              value: (UserFixtures.anyExpiresAt + 60) * 1000,
            },
          },
        );
      });

      it('should return true', () => {
        expect(result).toBe(true);
      });
    });

    describe('when called with a fractional expiration time, and redisClient.set() answers OK', () => {
      beforeAll(async () => {
        redisClientMock.set.mockResolvedValueOnce('OK');

        await oauthNonceRedisAdapter.consume(
          UserFixtures.anyIssuer,
          UserFixtures.anyNonce,
          UserFixtures.anyExpiresAt + 0.25,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call redisClient.set() with an expiry rounded up to the next whole second', () => {
        expect(redisClientMock.set).toHaveBeenCalledExactlyOnceWith(
          `auth:oauth:nonce:${UserFixtures.anyIssuer}:${UserFixtures.anyNonce}`,
          '1',
          {
            condition: 'NX',
            expiration: {
              type: 'PXAT',
              value: (UserFixtures.anyExpiresAt + 61) * 1000,
            },
          },
        );
      });
    });

    describe('when called, and redisClient.set() answers null', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.set.mockResolvedValueOnce(null);

        result = await oauthNonceRedisAdapter.consume(
          UserFixtures.anyIssuer,
          UserFixtures.anyNonce,
          UserFixtures.anyExpiresAt,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return false', () => {
        expect(result).toBe(false);
      });
    });

    describe('when called, and redisClient.set() rejects', () => {
      let thrown: unknown;

      beforeAll(async () => {
        redisClientMock.set.mockRejectedValueOnce(new Error('offline'));

        try {
          await oauthNonceRedisAdapter.consume(
            UserFixtures.anyIssuer,
            UserFixtures.anyNonce,
            UserFixtures.anyExpiresAt,
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw OAuthNonceStoreUnavailableError', () => {
        expect(thrown).toBeInstanceOf(OAuthNonceStoreUnavailableError);
      });
    });

    describe('when called, and redisClient.set() does not answer in time', () => {
      let thrown: unknown;

      beforeAll(async () => {
        vitest.useFakeTimers();

        redisClientMock.set.mockReturnValueOnce(buildPendingPromise());

        const consumePromise: Promise<boolean> = oauthNonceRedisAdapter.consume(
          UserFixtures.anyIssuer,
          UserFixtures.anyNonce,
          UserFixtures.anyExpiresAt,
        );
        const caughtPromise: Promise<unknown> = consumePromise.catch(
          (error: unknown): unknown => error,
        );

        await vitest.advanceTimersByTimeAsync(REDIS_CALL_TIMEOUT_MS);

        thrown = await caughtPromise;
      });

      afterAll(() => {
        vitest.useRealTimers();
        vitest.clearAllMocks();
      });

      it('should throw OAuthNonceStoreUnavailableError', () => {
        expect(thrown).toBeInstanceOf(OAuthNonceStoreUnavailableError);
      });
    });
  });
});
