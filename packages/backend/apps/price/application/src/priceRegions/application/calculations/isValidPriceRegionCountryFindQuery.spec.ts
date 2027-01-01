import { beforeAll, describe, expect, it } from 'vitest';

import { MAX_PAGE_SIZE } from '@pimiento/backend-common';

import { PriceRegionCountryFixtures } from '../fixtures/PriceRegionCountryFixtures.js';
import { PriceRegionCountryFindQuery } from '../models/PriceRegionCountryFindQuery.js';
import { isValidPriceRegionCountryFindQuery } from './isValidPriceRegionCountryFindQuery.js';

function buildCountryCodes(length: number): string[] {
  return Array.from(
    { length },
    (): string => PriceRegionCountryFixtures.any.countryCode,
  );
}

describe(isValidPriceRegionCountryFindQuery, () => {
  describe.each<[string, PriceRegionCountryFindQuery, boolean]>([
    ['no pagination', new PriceRegionCountryFindQuery({ filters: {} }), true],
    [
      'no pagination and more country codes than a page holds',
      new PriceRegionCountryFindQuery({
        filters: { countryCodes: buildCountryCodes(MAX_PAGE_SIZE + 1) },
      }),
      true,
    ],
    [
      'a pagination',
      new PriceRegionCountryFindQuery({
        filters: {},
        pagination: { page: 1, pageSize: MAX_PAGE_SIZE },
      }),
      true,
    ],
    [
      'a pagination and as many country codes as a page holds',
      new PriceRegionCountryFindQuery({
        filters: { countryCodes: buildCountryCodes(MAX_PAGE_SIZE) },
        pagination: { page: 1, pageSize: 10 },
      }),
      true,
    ],
    [
      'a pagination and more country codes than a page holds',
      new PriceRegionCountryFindQuery({
        filters: { countryCodes: buildCountryCodes(MAX_PAGE_SIZE + 1) },
        pagination: { page: 1, pageSize: 10 },
      }),
      false,
    ],
    [
      'an invalid pagination',
      new PriceRegionCountryFindQuery({
        filters: {},
        pagination: { page: 0, pageSize: 10 },
      }),
      false,
    ],
  ])(
    'having %s',
    (
      _: string,
      queryFixture: PriceRegionCountryFindQuery,
      expected: boolean,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isValidPriceRegionCountryFindQuery(queryFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
