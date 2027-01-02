import { beforeAll, describe, expect, it } from 'vitest';

import { buildUtcDate } from './buildUtcDate.js';

describe(buildUtcDate, () => {
  describe.each<[string, string, string]>([
    ['the first moment of a day', '2027-01-02T00:00:00.000Z', '2027-01-02'],
    ['the last moment of a day', '2027-01-02T23:59:59.999Z', '2027-01-02'],
    [
      'a moment that is another day in its time zone',
      '2027-01-02T00:30:00.000+02:00',
      '2027-01-01',
    ],
  ])('having %s', (_: string, dateFixture: string, expected: string) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildUtcDate(new Date(dateFixture));
      });

      it('should return the date in UTC', () => {
        expect(result).toBe(expected);
      });
    });
  });
});
