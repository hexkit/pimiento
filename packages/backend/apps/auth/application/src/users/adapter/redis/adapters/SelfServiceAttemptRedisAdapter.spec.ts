import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { type RedisClientType } from 'redis';

import { SelfServiceAttemptRedisAdapter } from './SelfServiceAttemptRedisAdapter.js';

const KEY_FIXTURE: string = 'auth:attempt:signUpByClientAddress:abc';
const NOW_MS: number = 1_800_000_000_000;
const REDIS_CALL_TIMEOUT_MS: number = 250;
const WINDOW_MS: number = 3_600_000;

interface MultiMock {
  exec: Mock<() => Promise<unknown[]>>;
  incr: Mock<(key: string) => MultiMock>;
  pExpire: Mock<(key: string, ms: number, mode: string) => MultiMock>;
  pTTL: Mock<(key: string) => MultiMock>;
}

function buildMultiMock(): MultiMock {
  const multiMock: MultiMock = {
    exec: vitest.fn(),
    incr: vitest.fn(),
    pExpire: vitest.fn(),
    pTTL: vitest.fn(),
  };

  multiMock.incr.mockReturnValue(multiMock);
  multiMock.pExpire.mockReturnValue(multiMock);
  multiMock.pTTL.mockReturnValue(multiMock);

  return multiMock;
}

async function buildPendingPromise<T>(): Promise<T> {
  return new Promise<T>(() => undefined);
}

describe(SelfServiceAttemptRedisAdapter, () => {
  let multiMock: MultiMock;
  let redisClientMock: { multi: Mock<() => MultiMock> };
  let selfServiceAttemptRedisAdapter: SelfServiceAttemptRedisAdapter;

  beforeEach(() => {
    vitest.useFakeTimers({ now: NOW_MS });

    multiMock = buildMultiMock();
    redisClientMock = {
      multi: vitest.fn().mockReturnValue(multiMock),
    };

    selfServiceAttemptRedisAdapter = new SelfServiceAttemptRedisAdapter(
      redisClientMock as unknown as RedisClientType,
    );
  });

  afterEach(() => {
    vitest.useRealTimers();
  });

  describe('.consume', () => {
    describe('when called, and Redis answers', () => {
      let result: unknown;

      beforeEach(async () => {
        multiMock.exec.mockResolvedValueOnce([3, 0, 1_000]);

        result = await selfServiceAttemptRedisAdapter.consume(
          KEY_FIXTURE,
          WINDOW_MS,
        );
      });

      it('should increment, set the window once, and read the remaining time', () => {
        expect(multiMock.incr).toHaveBeenCalledExactlyOnceWith(KEY_FIXTURE);
        expect(multiMock.pExpire).toHaveBeenCalledExactlyOnceWith(
          KEY_FIXTURE,
          WINDOW_MS,
          'NX',
        );
        expect(multiMock.pTTL).toHaveBeenCalledExactlyOnceWith(KEY_FIXTURE);
      });

      it('should return the count and the reset time', () => {
        expect(result).toStrictEqual({
          count: 3,
          resetAt: NOW_MS + 1_000,
        });
      });
    });

    describe('when called, and Redis answers an unexpected reply', () => {
      let result: unknown;

      beforeEach(async () => {
        multiMock.exec.mockResolvedValueOnce([null, 0, 1_000]);

        result = await selfServiceAttemptRedisAdapter.consume(
          KEY_FIXTURE,
          WINDOW_MS,
        );
      });

      it('should count in memory', () => {
        expect(result).toStrictEqual({
          count: 1,
          resetAt: NOW_MS + WINDOW_MS,
        });
      });
    });

    describe('when called twice, and Redis rejects', () => {
      let results: unknown[];

      beforeEach(async () => {
        multiMock.exec.mockRejectedValue(new Error('offline'));

        results = [
          await selfServiceAttemptRedisAdapter.consume(KEY_FIXTURE, WINDOW_MS),
          await selfServiceAttemptRedisAdapter.consume(KEY_FIXTURE, WINDOW_MS),
        ];
      });

      it('should count in memory within one window', () => {
        expect(results).toStrictEqual([
          { count: 1, resetAt: NOW_MS + WINDOW_MS },
          { count: 2, resetAt: NOW_MS + WINDOW_MS },
        ]);
      });
    });

    describe('when called after the window, and Redis rejects', () => {
      let result: unknown;

      beforeEach(async () => {
        multiMock.exec.mockRejectedValue(new Error('offline'));

        await selfServiceAttemptRedisAdapter.consume(KEY_FIXTURE, WINDOW_MS);

        vitest.setSystemTime(NOW_MS + WINDOW_MS);

        result = await selfServiceAttemptRedisAdapter.consume(
          KEY_FIXTURE,
          WINDOW_MS,
        );
      });

      it('should start a new window', () => {
        expect(result).toStrictEqual({
          count: 1,
          resetAt: NOW_MS + 2 * WINDOW_MS,
        });
      });
    });

    describe('when called, and Redis does not answer in time', () => {
      let result: unknown;

      beforeEach(async () => {
        multiMock.exec.mockReturnValueOnce(buildPendingPromise());

        const resultPromise: Promise<unknown> =
          selfServiceAttemptRedisAdapter.consume(KEY_FIXTURE, WINDOW_MS);

        await vitest.advanceTimersByTimeAsync(REDIS_CALL_TIMEOUT_MS);

        result = await resultPromise;
      });

      it('should count in memory', () => {
        expect(result).toStrictEqual({
          count: 1,
          resetAt: NOW_MS + WINDOW_MS + REDIS_CALL_TIMEOUT_MS,
        });
      });
    });

    describe('when called for more than 10000 keys, and Redis rejects', () => {
      let result: unknown;

      beforeEach(async () => {
        multiMock.exec.mockRejectedValue(new Error('offline'));

        await selfServiceAttemptRedisAdapter.consume('first', WINDOW_MS);
        await selfServiceAttemptRedisAdapter.consume('first', WINDOW_MS);

        for (let index: number = 0; index < 10_000; index++) {
          await selfServiceAttemptRedisAdapter.consume(
            `key-${index.toString()}`,
            WINDOW_MS,
          );
        }

        result = await selfServiceAttemptRedisAdapter.consume(
          'first',
          WINDOW_MS,
        );
      });

      it('should have dropped the oldest key', () => {
        expect(result).toStrictEqual({
          count: 1,
          resetAt: NOW_MS + WINDOW_MS,
        });
      });
    });
  });
});
