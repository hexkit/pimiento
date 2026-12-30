import { beforeAll, describe, expect, it } from 'vitest';

import { type ProductSearch } from '@pimiento/backend-http';
import { type IndexedProductFindQuery } from '@pimiento/backend-product-grpc';

import { StoreFixtures } from '../../../../stores/adapter/http/fixtures/StoreFixtures.js';
import { buildGrpcIndexedProductFindQuery } from './buildGrpcIndexedProductFindQuery.js';

describe(buildGrpcIndexedProductFindQuery, () => {
  describe.each<[string, ProductSearch, string[], IndexedProductFindQuery]>([
    [
      'an empty search and no store',
      {},
      [],
      {
        filters: {
          ids: [],
          lowestPrice: undefined,
          storeIds: [],
          text: undefined,
        },
        lowestPriceSort: undefined,
        pagination: { page: 1, pageSize: 10 },
      },
    ],
    [
      'a search with every field and a store',
      {
        page: 2,
        pageSize: 20,
        priceRange: {
          currencyCode: 'eur',
          maximum: { decimals: 0, value: 20 },
          minimum: { decimals: 2, value: 1050 },
        },
        sort: { currencyCode: 'eur', direction: 'desc', kind: 'price' },
        text: 'shirt',
      },
      [StoreFixtures.any.id],
      {
        filters: {
          ids: [],
          lowestPrice: {
            currencyCode: 'eur',
            maximum: { decimals: 0, value: 20n },
            minimum: { decimals: 2, value: 1050n },
          },
          storeIds: [StoreFixtures.any.id],
          text: 'shirt',
        },
        lowestPriceSort: { currencyCode: 'eur', descending: true },
        pagination: { page: 2, pageSize: 20 },
      },
    ],
    [
      'a price range without limits and an ascending price sort',
      {
        priceRange: { currencyCode: 'eur' },
        sort: { currencyCode: 'usd', direction: 'asc', kind: 'price' },
      },
      [],
      {
        filters: {
          ids: [],
          lowestPrice: {
            currencyCode: 'eur',
            maximum: undefined,
            minimum: undefined,
          },
          storeIds: [],
          text: undefined,
        },
        lowestPriceSort: { currencyCode: 'usd', descending: false },
        pagination: { page: 1, pageSize: 10 },
      },
    ],
    [
      'a relevance sort',
      { sort: { kind: 'relevance' } },
      [],
      {
        filters: {
          ids: [],
          lowestPrice: undefined,
          storeIds: [],
          text: undefined,
        },
        lowestPriceSort: undefined,
        pagination: { page: 1, pageSize: 10 },
      },
    ],
  ])(
    'having %s',
    (
      _: string,
      searchFixture: ProductSearch,
      storeIdsFixture: string[],
      expected: IndexedProductFindQuery,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildGrpcIndexedProductFindQuery(
            searchFixture,
            storeIdsFixture,
          );
        });

        it('should return the find query', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
