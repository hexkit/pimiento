import { beforeAll, describe, expect, it } from 'vitest';

import { findCountryName } from './findCountryName.ts';

describe(findCountryName, () => {
  describe.each<[string, string, string]>([
    ['a known country code', 'ES', 'Spain'],
    ['a known country code with a non-ASCII name', 'AX', 'Åland Islands'],
    ['an unknown country code', 'XX', 'XX'],
  ])('having %s', (_: string, countryCodeFixture: string, expected: string) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = findCountryName(countryCodeFixture);
      });

      it('should return the country name or the code', () => {
        expect(result).toBe(expected);
      });
    });
  });
});
