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

import { SelfServiceAttemptStoreUnavailableError } from '../../../application/models/SelfServiceAttemptStoreUnavailableError.js';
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

async function catchError(run: () => Promise<unknown>): Promise<unknown> {
  try {
    await run();
  } catch (error: unknown) {
    return error;
  }

  return undefined;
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

    describe.each<[string, unknown[]]>([
      ['a count that is not a number', [null, 0, 1_000]],
      ['a remaining time that is not a number', [3, 0, null]],
    ])('when called, and Redis answers %s', (_: string, reply: unknown[]) => {
      let thrown: unknown;

      beforeEach(async () => {
        multiMock.exec.mockResolvedValueOnce(reply);

        thrown = await catchError(async () =>
          selfServiceAttemptRedisAdapter.consume(KEY_FIXTURE, WINDOW_MS),
        );
      });

      it('should throw SelfServiceAttemptStoreUnavailableError', () => {
        expect(thrown).toBeInstanceOf(SelfServiceAttemptStoreUnavailableError);
      });
    });

    describe('when called, and Redis rejects', () => {
      let redisErrorFixture: Error;
      let thrown: unknown;

      beforeEach(async () => {
        redisErrorFixture = new Error('offline');

        multiMock.exec.mockRejectedValueOnce(redisErrorFixture);

        thrown = await catchError(async () =>
          selfServiceAttemptRedisAdapter.consume(KEY_FIXTURE, WINDOW_MS),
        );
      });

      it('should throw SelfServiceAttemptStoreUnavailableError caused by the Redis error', () => {
        expect(thrown).toBeInstanceOf(SelfServiceAttemptStoreUnavailableError);
        expect(thrown).toHaveProperty('cause', redisErrorFixture);
      });
    });

    describe('when called, and Redis does not answer in time', () => {
      let thrown: unknown;

      beforeEach(async () => {
        multiMock.exec.mockReturnValueOnce(buildPendingPromise());

        const caughtPromise: Promise<unknown> = catchError(async () =>
          selfServiceAttemptRedisAdapter.consume(KEY_FIXTURE, WINDOW_MS),
        );

        await vitest.advanceTimersByTimeAsync(REDIS_CALL_TIMEOUT_MS);

        thrown = await caughtPromise;
      });

      it('should throw SelfServiceAttemptStoreUnavailableError', () => {
        expect(thrown).toBeInstanceOf(SelfServiceAttemptStoreUnavailableError);
      });
    });
  });
});
