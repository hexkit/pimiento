import { beforeAll, describe, expect, it } from 'vitest';

import { findRegionName } from './findRegionName.ts';

describe(findRegionName, () => {
  describe.each<[string, string, string, string]>([
    ['a known region', 'ES', 'M', 'Madrid'],
    ['an unknown region of a known country', 'ES', 'XX', 'ES-XX'],
    ['a region of an unknown country', 'XX', 'M', 'XX-M'],
  ])(
    'having %s',
    (
      _: string,
      countryCodeFixture: string,
      provinceCodeFixture: string,
      expected: string,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = findRegionName(countryCodeFixture, provinceCodeFixture);
        });

        it('should return the region name or the subdivision code', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
