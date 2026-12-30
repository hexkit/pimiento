import { type estypes } from '@elastic/elasticsearch';
import { type Builder } from '@pimiento/backend-patterns';

import { type IndexedProductSort } from '../../../application/models/IndexedProductSort.js';

const mostRelevantThenNewestFirst: readonly estypes.SortCombinations[] = [
  { _score: { order: 'desc' } },
  { createdAt: { order: 'desc' } },
  { id: { order: 'asc' } },
];

export class SortFromIndexedProductSortBuilder implements Builder<
  estypes.SortCombinations[],
  [IndexedProductSort]
> {
  public build(sort: IndexedProductSort): estypes.SortCombinations[] {
    if (sort.kind === 'relevance') {
      return [...mostRelevantThenNewestFirst];
    }

    return [
      {
        'lowestPrices.amount': {
          missing: '_last',
          nested: {
            filter: {
              term: { 'lowestPrices.currencyCode': sort.currencyCode },
            },
            path: 'lowestPrices',
          },
          order: sort.direction,
        },
      },
      ...mostRelevantThenNewestFirst,
    ];
  }
}
