import { beforeAll, describe, expect, it } from 'vitest';

import { isCalendarDate } from './isCalendarDate.js';

describe(isCalendarDate, () => {
  describe.each<[string, string, boolean]>([
    ['a date', '2026-12-26', true],
    ['the last day of a leap February', '2028-02-29', true],
    ['a day that does not exist', '2026-02-30', false],
    ['a month that does not exist', '2026-13-01', false],
    ['a date without leading zeros', '2026-1-1', false],
    ['a timestamp', '2026-12-26T00:00:00Z', false],
  ])('having %s', (_: string, valueFixture: string, expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isCalendarDate(valueFixture);
      });

      it(`should return ${String(expected)}`, () => {
        expect(result).toBe(expected);
      });
    });
  });
});
