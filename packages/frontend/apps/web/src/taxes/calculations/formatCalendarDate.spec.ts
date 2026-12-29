import { beforeAll, describe, expect, it } from 'vitest';

import { formatCalendarDate } from './formatCalendarDate.ts';

describe(formatCalendarDate, () => {
  describe.each<[string, string, string]>([
    ['a date', '2027-01-01', '1 January 2027'],
  ])('having %s', (_: string, inputFixture: string, expected: string) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = formatCalendarDate(inputFixture);
      });

      it('should return the date in words', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
