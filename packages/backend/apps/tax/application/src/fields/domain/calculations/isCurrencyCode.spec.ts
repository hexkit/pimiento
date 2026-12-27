import { beforeAll, describe, expect, it } from 'vitest';

import { isCurrencyCode } from './isCurrencyCode.js';

describe(isCurrencyCode, () => {
  describe.each<[string, string, boolean]>([
    ['a lowercase code', 'eur', true],
    ['an uppercase code', 'EUR', false],
    ['an empty code', '', false],
  ])('having %s', (_: string, valueFixture: string, expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isCurrencyCode(valueFixture);
      });

      it(`should return ${String(expected)}`, () => {
        expect(result).toBe(expected);
      });
    });
  });
});
