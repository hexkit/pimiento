import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { withRedisCallTimeout } from './withRedisCallTimeout.ts';

const REDIS_CALL_TIMEOUT_MS: number = 250;

async function catchError(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}

describe(withRedisCallTimeout, () => {
  beforeAll(() => {
    vitest.useFakeTimers();
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('having a promise that resolves in time', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await withRedisCallTimeout(Promise.resolve('OK'));
      });

      it('should resolve with the promise value', () => {
        expect(result).toBe('OK');
      });

      it('should clear the timeout', () => {
        expect(vitest.getTimerCount()).toBe(0);
      });
    });
  });

  describe('having a promise that rejects in time', () => {
    describe('when called', () => {
      let redisErrorFixture: Error;
      let thrown: unknown;

      beforeAll(async () => {
        redisErrorFixture = new Error('offline');

        thrown = await catchError(
          withRedisCallTimeout(Promise.reject(redisErrorFixture)),
        );
      });

      it('should reject with the promise error', () => {
        expect(thrown).toBe(redisErrorFixture);
      });

      it('should clear the timeout', () => {
        expect(vitest.getTimerCount()).toBe(0);
      });
    });
  });

  describe('having a promise that does not settle in time', () => {
    describe('when called', () => {
      let thrown: unknown;

      beforeAll(async () => {
        const caughtPromise: Promise<unknown> = catchError(
          withRedisCallTimeout(new Promise<never>(() => undefined)),
        );

        await vitest.advanceTimersByTimeAsync(REDIS_CALL_TIMEOUT_MS);

        thrown = await caughtPromise;
      });

      it('should reject with a timeout error', () => {
        expect(thrown).toStrictEqual(new Error('Redis call timed out'));
      });
    });
  });
});
