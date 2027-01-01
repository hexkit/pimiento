import { beforeAll, describe, expect, it } from 'vitest';

import { isCountryCode } from './isCountryCode.ts';

describe(isCountryCode, () => {
  describe.each<[string, string, boolean]>([
    ['a country code', 'PT', true],
    ['a country code in lower case', 'pt', false],
    ['two letters that no country has', 'ZZ', false],
    ['another text', '<script>', false],
    ['an empty text', '', false],
  ])('having %s', (_: string, textFixture: string, expectedResult: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isCountryCode(textFixture);
      });

      it('should return the expected result', () => {
        expect(result).toBe(expectedResult);
      });
    });
  });
});
