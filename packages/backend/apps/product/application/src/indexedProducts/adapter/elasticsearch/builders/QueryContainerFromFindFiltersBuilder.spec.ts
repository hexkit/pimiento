import { beforeAll, describe, expect, it } from 'vitest';

import { type IndexedProductFindFilters } from '../../../application/models/IndexedProductFindFilters.js';
import { QueryContainerFromFindFiltersBuilder } from './QueryContainerFromFindFiltersBuilder.js';

function buildLowestPriceClause(range: object): object {
  return {
    nested: {
      path: 'lowestPrices',
      query: {
        bool: {
          filter: [
            { term: { 'lowestPrices.currencyCode': 'eur' } },
            { range: { 'lowestPrices.amount': range } },
          ],
        },
      },
    },
  };
}

function buildTextScoreClause(field: string, boost: number): object {
  return {
    dis_max: {
      boost,
      queries: [
        { match: { [field]: { fuzziness: 'AUTO', query: 'shirt' } } },
        {
          match_bool_prefix: {
            [field]: { boost: 0.2, fuzziness: 'AUTO', query: 'shirt' },
          },
        },
      ],
    },
  };
}

describe(QueryContainerFromFindFiltersBuilder, () => {
  describe('.build', () => {
    describe.each<[string, IndexedProductFindFilters, object[]]>([
      ['no filters', {}, []],
      ['ids', { ids: ['id'] }, [{ terms: { id: ['id'] } }]],
      [
        'store ids',
        { storeIds: ['storeId'] },
        [{ terms: { storeId: ['storeId'] } }],
      ],
      [
        'a minimum price',
        {
          lowestPrice: {
            currencyCode: 'eur',
            minimum: { decimals: 2, value: 1050n },
          },
        },
        [buildLowestPriceClause({ gte: 10.5 })],
      ],
      [
        'a maximum price',
        {
          lowestPrice: {
            currencyCode: 'eur',
            maximum: { decimals: 0, value: 20n },
          },
        },
        [buildLowestPriceClause({ lte: 20 })],
      ],
    ])(
      'having %s',
      (
        _: string,
        filtersFixture: IndexedProductFindFilters,
        expectedFilter: object[],
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = new QueryContainerFromFindFiltersBuilder().build(
              filtersFixture,
            );
          });

          it('should return a query that does not score', () => {
            expect(result).toStrictEqual({
              bool: { filter: expectedFilter, should: [] },
            });
          });
        });
      },
    );

    describe('having a text', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = new QueryContainerFromFindFiltersBuilder().build({
            text: 'shirt',
          });
        });

        it('should return a typo tolerant query that scores titles above descriptions', () => {
          expect(result).toStrictEqual({
            bool: {
              filter: [
                {
                  dis_max: {
                    queries: [
                      {
                        match: {
                          searchedText: {
                            fuzziness: 'AUTO',
                            minimum_should_match: '2<75%',
                            query: 'shirt',
                          },
                        },
                      },
                      {
                        match_bool_prefix: {
                          searchedText: {
                            fuzziness: 'AUTO',
                            operator: 'and',
                            query: 'shirt',
                          },
                        },
                      },
                    ],
                  },
                },
              ],
              should: [
                buildTextScoreClause('title', 10),
                buildTextScoreClause('description', 2),
              ],
            },
          });
        });
      });
    });
  });
});
