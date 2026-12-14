import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { withRedisCallTimeout } from './withRedisCallTimeout.js';

const REDIS_CALL_TIMEOUT_MS: number = 250;

describe(withRedisCallTimeout, () => {
  describe('having a promise that resolves in time', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await withRedisCallTimeout(Promise.resolve('OK'));
      });

      it('should resolve with the promise value', () => {
        expect(result).toBe('OK');
      });
    });
  });

  describe('having a promise that does not settle in time', () => {
    describe('when called', () => {
      let thrown: unknown;

      beforeAll(async () => {
        vitest.useFakeTimers();

        const caughtPromise: Promise<unknown> = withRedisCallTimeout(
          new Promise<never>(() => undefined),
        ).catch((error: unknown): unknown => error);

        await vitest.advanceTimersByTimeAsync(REDIS_CALL_TIMEOUT_MS);

        thrown = await caughtPromise;
      });

      afterAll(() => {
        vitest.useRealTimers();
      });

      it('should reject with a timeout error', () => {
        expect(thrown).toStrictEqual(new Error('Redis call timed out'));
      });
    });
  });
});
