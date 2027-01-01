import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { calculateRemainingMilliseconds } from './calculateRemainingMilliseconds.js';

describe(calculateRemainingMilliseconds, () => {
  describe.each<[string, Date, number]>([
    ['a deadline ahead', new Date('2026-12-31T10:00:01.500Z'), 1500],
    ['a deadline that passed', new Date('2026-12-31T09:59:59.000Z'), 0],
  ])('having %s', (_: string, deadlineFixture: Date, expected: number) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        vitest.useFakeTimers({ now: new Date('2026-12-31T10:00:00.000Z') });

        result = calculateRemainingMilliseconds(deadlineFixture);
      });

      afterAll(() => {
        vitest.useRealTimers();
      });

      it('should return the milliseconds that are left', () => {
        expect(result).toBe(expected);
      });
    });
  });
});
