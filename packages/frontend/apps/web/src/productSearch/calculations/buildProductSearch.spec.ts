import { beforeAll, describe, expect, it } from 'vitest';

import { type ProductSearch } from '@pimiento/backend-http';

import { SearchFixtures } from '../fixtures/SearchFixtures.ts';
import { type SearchCriteria } from '../models/SearchCriteria.ts';
import { buildProductSearch } from './buildProductSearch.ts';

describe(buildProductSearch, () => {
  describe.each<[string, SearchCriteria, ProductSearch]>([
    [
      'the default criteria',
      SearchFixtures.anyCriteria,
      { page: 1, pageSize: 24, sort: { kind: 'relevance' } },
    ],
    [
      'every filter',
      SearchFixtures.withEveryFilterCriteria,
      {
        page: 2,
        pageSize: 24,
        priceRange: {
          currencyCode: 'usd',
          maximum: { decimals: 0, value: 20 },
          minimum: { decimals: 2, value: 1050 },
        },
        sort: { currencyCode: 'usd', direction: 'desc', kind: 'price' },
        text: 'linen shirt',
      },
    ],
    [
      'a minimum price and an ascending price sort',
      {
        ...SearchFixtures.anyCriteria,
        minimumPrice: '5',
        sort: 'price-asc',
      },
      {
        page: 1,
        pageSize: 24,
        priceRange: {
          currencyCode: 'eur',
          minimum: { decimals: 0, value: 5 },
        },
        sort: { currencyCode: 'eur', direction: 'asc', kind: 'price' },
      },
    ],
    [
      'a maximum price',
      { ...SearchFixtures.anyCriteria, maximumPrice: '5' },
      {
        page: 1,
        pageSize: 24,
        priceRange: {
          currencyCode: 'eur',
          maximum: { decimals: 0, value: 5 },
        },
        sort: { kind: 'relevance' },
      },
    ],
  ])(
    'having %s',
    (_: string, criteriaFixture: SearchCriteria, expected: ProductSearch) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildProductSearch(criteriaFixture);
        });

        it('should return the search', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
