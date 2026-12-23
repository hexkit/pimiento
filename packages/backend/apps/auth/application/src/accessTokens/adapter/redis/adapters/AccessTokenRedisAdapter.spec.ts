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

import { AccessTokenFixtures } from '../../../application/fixtures/AccessTokenFixtures.js';
import { AccessTokenFindQuery } from '../../../application/models/AccessTokenFindQuery.js';
import { AccessTokenStoreUnavailableError } from '../../../application/models/AccessTokenStoreUnavailableError.js';
import { AccessTokenRedisAdapter } from './AccessTokenRedisAdapter.js';

const REDIS_CALL_TIMEOUT_MS: number = 250;
const TOKEN_KEY: string = `auth:access-token:${AccessTokenFixtures.anyHash}`;

async function buildPendingPromise<T>(): Promise<T> {
  return new Promise<T>(() => undefined);
}

async function catchError(run: () => Promise<unknown>): Promise<unknown> {
  try {
    await run();
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}

async function catchTimedOutError(
  run: () => Promise<unknown>,
): Promise<unknown> {
  const caughtPromise: Promise<unknown> = run().catch(
    (error: unknown): unknown => error,
  );

  await vitest.advanceTimersByTimeAsync(REDIS_CALL_TIMEOUT_MS);

  return caughtPromise;
}

describe(AccessTokenRedisAdapter, () => {
  let accessTokenRedisAdapter: AccessTokenRedisAdapter;
  let redisClientMock: Mocked<Pick<RedisClientType, 'del' | 'mGet' | 'set'>>;

  beforeAll(() => {
    redisClientMock = {
      del: vitest.fn(),
      mGet: vitest.fn(),
      set: vitest.fn(),
    };

    accessTokenRedisAdapter = new AccessTokenRedisAdapter(
      redisClientMock as unknown as RedisClientType,
    );
  });

  describe('.findMany', () => {
    describe('when called, and redisClient.mGet() answers a record', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.mGet.mockResolvedValueOnce([
          JSON.stringify(AccessTokenFixtures.anyRecord),
        ]);

        result = await accessTokenRedisAdapter.findMany(
          new AccessTokenFindQuery({
            filters: { tokenHashes: [AccessTokenFixtures.anyHash] },
          }),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call redisClient.mGet() with the token keys', () => {
        expect(redisClientMock.mGet).toHaveBeenCalledExactlyOnceWith([
          TOKEN_KEY,
        ]);
      });

      it('should return the records', () => {
        expect(result).toStrictEqual([AccessTokenFixtures.anyRecord]);
      });
    });

    describe('when called, and redisClient.mGet() answers null', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.mGet.mockResolvedValueOnce([null]);

        result = await accessTokenRedisAdapter.findMany(
          new AccessTokenFindQuery({
            filters: { tokenHashes: [AccessTokenFixtures.anyHash] },
          }),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return no records', () => {
        expect(result).toStrictEqual([]);
      });
    });

    describe.each<[string, string]>([
      ['text that is not JSON', 'not json'],
      ['JSON that is not an object', '42'],
      ['a record without a user id', '{"credentialVersion":3}'],
      [
        'a record with a fractional version',
        '{"credentialVersion":1.5,"userId":"20000000-0000-4000-8000-000000000001"}',
      ],
    ])(
      'when called, and redisClient.mGet() answers %s',
      (_: string, valueFixture: string) => {
        let result: unknown;

        beforeAll(async () => {
          redisClientMock.mGet.mockResolvedValueOnce([valueFixture]);

          result = await accessTokenRedisAdapter.findMany(
            new AccessTokenFindQuery({
              filters: { tokenHashes: [AccessTokenFixtures.anyHash] },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return no records', () => {
          expect(result).toStrictEqual([]);
        });
      },
    );

    describe('when called, and redisClient.mGet() rejects', () => {
      let thrown: unknown;

      beforeAll(async () => {
        redisClientMock.mGet.mockRejectedValueOnce(new Error('offline'));

        thrown = await catchError(async () =>
          accessTokenRedisAdapter.findMany(
            new AccessTokenFindQuery({
              filters: { tokenHashes: [AccessTokenFixtures.anyHash] },
            }),
          ),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw AccessTokenStoreUnavailableError', () => {
        expect(thrown).toBeInstanceOf(AccessTokenStoreUnavailableError);
      });
    });

    describe('when called, and redisClient.mGet() does not answer in time', () => {
      let thrown: unknown;

      beforeAll(async () => {
        vitest.useFakeTimers();

        redisClientMock.mGet.mockReturnValueOnce(buildPendingPromise());

        thrown = await catchTimedOutError(async () =>
          accessTokenRedisAdapter.findMany(
            new AccessTokenFindQuery({
              filters: { tokenHashes: [AccessTokenFixtures.anyHash] },
            }),
          ),
        );
      });

      afterAll(() => {
        vitest.useRealTimers();
        vitest.clearAllMocks();
      });

      it('should throw AccessTokenStoreUnavailableError', () => {
        expect(thrown).toBeInstanceOf(AccessTokenStoreUnavailableError);
      });
    });

    describe('having no token hashes', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await accessTokenRedisAdapter.findMany(
            new AccessTokenFindQuery({ filters: { tokenHashes: [] } }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call redisClient.mGet()', () => {
          expect(redisClientMock.mGet).not.toHaveBeenCalled();
        });

        it('should return no records', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });
  });

  describe('.findOne', () => {
    describe('when called, and redisClient.mGet() answers a record', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.mGet.mockResolvedValueOnce([
          JSON.stringify(AccessTokenFixtures.anyRecord),
        ]);

        result = await accessTokenRedisAdapter.findOne(
          new AccessTokenFindQuery({
            filters: { tokenHashes: [AccessTokenFixtures.anyHash] },
          }),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return the record', () => {
        expect(result).toStrictEqual(AccessTokenFixtures.anyRecord);
      });
    });

    describe('when called, and redisClient.mGet() answers null', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.mGet.mockResolvedValueOnce([null]);

        result = await accessTokenRedisAdapter.findOne(
          new AccessTokenFindQuery({
            filters: { tokenHashes: [AccessTokenFixtures.anyHash] },
          }),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return null', () => {
        expect(result).toBeNull();
      });
    });
  });

  describe('.issue', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.set.mockResolvedValueOnce('OK');

        result = await accessTokenRedisAdapter.issue(
          AccessTokenFixtures.anyHash,
          AccessTokenFixtures.anyRecord,
          AccessTokenFixtures.anyExpiresAt,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call redisClient.set() with the record and the expiry', () => {
        expect(redisClientMock.set).toHaveBeenCalledExactlyOnceWith(
          TOKEN_KEY,
          JSON.stringify(AccessTokenFixtures.anyRecord),
          {
            expiration: {
              type: 'PXAT',
              value: AccessTokenFixtures.anyExpiresAt.getTime(),
            },
          },
        );
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and redisClient.set() rejects', () => {
      let thrown: unknown;

      beforeAll(async () => {
        redisClientMock.set.mockRejectedValueOnce(new Error('offline'));

        thrown = await catchError(async () =>
          accessTokenRedisAdapter.issue(
            AccessTokenFixtures.anyHash,
            AccessTokenFixtures.anyRecord,
            AccessTokenFixtures.anyExpiresAt,
          ),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw AccessTokenStoreUnavailableError', () => {
        expect(thrown).toBeInstanceOf(AccessTokenStoreUnavailableError);
      });
    });

    describe('when called, and redisClient.set() does not answer in time', () => {
      let thrown: unknown;

      beforeAll(async () => {
        vitest.useFakeTimers();

        redisClientMock.set.mockReturnValueOnce(buildPendingPromise());

        thrown = await catchTimedOutError(async () =>
          accessTokenRedisAdapter.issue(
            AccessTokenFixtures.anyHash,
            AccessTokenFixtures.anyRecord,
            AccessTokenFixtures.anyExpiresAt,
          ),
        );
      });

      afterAll(() => {
        vitest.useRealTimers();
        vitest.clearAllMocks();
      });

      it('should throw AccessTokenStoreUnavailableError', () => {
        expect(thrown).toBeInstanceOf(AccessTokenStoreUnavailableError);
      });
    });
  });

  describe('.revoke', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        redisClientMock.del.mockResolvedValueOnce(1);

        result = await accessTokenRedisAdapter.revoke(
          AccessTokenFixtures.anyHash,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call redisClient.del() with the token key', () => {
        expect(redisClientMock.del).toHaveBeenCalledExactlyOnceWith(TOKEN_KEY);
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and redisClient.del() rejects', () => {
      let thrown: unknown;

      beforeAll(async () => {
        redisClientMock.del.mockRejectedValueOnce(new Error('offline'));

        thrown = await catchError(async () =>
          accessTokenRedisAdapter.revoke(AccessTokenFixtures.anyHash),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw AccessTokenStoreUnavailableError', () => {
        expect(thrown).toBeInstanceOf(AccessTokenStoreUnavailableError);
      });
    });

    describe('when called, and redisClient.del() does not answer in time', () => {
      let thrown: unknown;

      beforeAll(async () => {
        vitest.useFakeTimers();

        redisClientMock.del.mockReturnValueOnce(buildPendingPromise());

        thrown = await catchTimedOutError(async () =>
          accessTokenRedisAdapter.revoke(AccessTokenFixtures.anyHash),
        );
      });

      afterAll(() => {
        vitest.useRealTimers();
        vitest.clearAllMocks();
      });

      it('should throw AccessTokenStoreUnavailableError', () => {
        expect(thrown).toBeInstanceOf(AccessTokenStoreUnavailableError);
      });
    });
  });
});
