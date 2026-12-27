import { beforeAll, describe, expect, it } from 'vitest';

import { isIso3166CountryCode } from './isIso3166CountryCode.js';

describe(isIso3166CountryCode, () => {
  describe.each<[string, string, boolean]>([
    ['an assigned code', 'ES', true],
    ['a lowercase code', 'es', false],
    ['an unassigned code', 'XX', false],
  ])(
    'having %s',
    (_: string, countryCodeFixture: string, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isIso3166CountryCode(countryCodeFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
