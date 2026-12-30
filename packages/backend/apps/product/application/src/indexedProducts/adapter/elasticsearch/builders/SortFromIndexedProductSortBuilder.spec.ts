import { beforeAll, describe, expect, it } from 'vitest';

import { type IndexedProductSort } from '../../../application/models/IndexedProductSort.js';
import { SortFromIndexedProductSortBuilder } from './SortFromIndexedProductSortBuilder.js';

const MOST_RELEVANT_THEN_NEWEST_FIRST: unknown[] = [
  { _score: { order: 'desc' } },
  { createdAt: { order: 'desc' } },
  { id: { order: 'asc' } },
];

describe(SortFromIndexedProductSortBuilder, () => {
  describe('.build', () => {
    describe.each<[string, IndexedProductSort, unknown[]]>([
      [
        'a relevance sort',
        { kind: 'relevance' },
        MOST_RELEVANT_THEN_NEWEST_FIRST,
      ],
      [
        'a price sort',
        { currencyCode: 'eur', direction: 'desc', kind: 'lowestPrice' },
        [
          {
            'lowestPrices.amount': {
              missing: '_last',
              nested: {
                filter: { term: { 'lowestPrices.currencyCode': 'eur' } },
                path: 'lowestPrices',
              },
              order: 'desc',
            },
          },
          ...MOST_RELEVANT_THEN_NEWEST_FIRST,
        ],
      ],
    ])(
      'having %s',
      (_: string, sortFixture: IndexedProductSort, expected: unknown[]) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = new SortFromIndexedProductSortBuilder().build(sortFixture);
          });

          it('should return the Elasticsearch sort', () => {
            expect(result).toStrictEqual(expected);
          });
        });
      },
    );
  });
});
