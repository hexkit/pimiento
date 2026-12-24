import { beforeAll, describe, expect, it } from 'vitest';

import { MAX_PAGE_SIZE } from '@pimiento/backend-common';

import { PriceRegionFixtures } from '../fixtures/PriceRegionFixtures.js';
import { PriceRegionFindQuery } from '../models/PriceRegionFindQuery.js';
import { isValidPriceRegionFindQuery } from './isValidPriceRegionFindQuery.js';

function buildIds(length: number): string[] {
  return Array.from({ length }, (): string => PriceRegionFixtures.any.id);
}

describe(isValidPriceRegionFindQuery, () => {
  describe.each<[string, PriceRegionFindQuery, boolean]>([
    ['no pagination', new PriceRegionFindQuery({ filters: {} }), true],
    [
      'no pagination and more ids than a page holds',
      new PriceRegionFindQuery({
        filters: { ids: buildIds(MAX_PAGE_SIZE + 1) },
      }),
      true,
    ],
    [
      'a pagination',
      new PriceRegionFindQuery({
        filters: {},
        pagination: { page: 1, pageSize: MAX_PAGE_SIZE },
      }),
      true,
    ],
    [
      'a pagination and as many ids as a page holds',
      new PriceRegionFindQuery({
        filters: { ids: buildIds(MAX_PAGE_SIZE) },
        pagination: { page: 1, pageSize: 10 },
      }),
      true,
    ],
    [
      'a pagination and more ids than a page holds',
      new PriceRegionFindQuery({
        filters: { ids: buildIds(MAX_PAGE_SIZE + 1) },
        pagination: { page: 1, pageSize: 10 },
      }),
      false,
    ],
    [
      'an invalid pagination',
      new PriceRegionFindQuery({
        filters: {},
        pagination: { page: 0, pageSize: 10 },
      }),
      false,
    ],
  ])(
    'having %s',
    (_: string, queryFixture: PriceRegionFindQuery, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isValidPriceRegionFindQuery(queryFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
