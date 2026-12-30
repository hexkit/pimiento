import { type estypes } from '@elastic/elasticsearch';
import { type Builder } from '@pimiento/backend-patterns';

import { type IndexedProductFindFilters } from '../../../application/models/IndexedProductFindFilters.js';
import { type LowestPriceFilter } from '../../../application/models/LowestPriceFilter.js';
import { toNumericAmount } from '../calculations/toNumericAmount.js';

type QueryContainer = NonNullable<estypes.QueryDslQueryContainer>;

const TYPO_TOLERANCE: string = 'AUTO';

const TITLE_BOOST: number = 10;
const DESCRIPTION_BOOST: number = 2;
const UNFINISHED_WORD_BOOST: number = 0.2;

const EVERY_WORD_UP_TO_TWO_THEN_THREE_QUARTERS: string = '2<75%';

export class QueryContainerFromFindFiltersBuilder implements Builder<
  QueryContainer,
  [IndexedProductFindFilters]
> {
  public build(filters: IndexedProductFindFilters): QueryContainer {
    const filter: QueryContainer[] = [];
    const should: QueryContainer[] = [];

    if (filters.ids !== undefined) {
      filter.push({ terms: { id: [...filters.ids] } });
    }

    if (filters.lowestPrice !== undefined) {
      filter.push(this.#buildLowestPriceClause(filters.lowestPrice));
    }

    if (filters.storeIds !== undefined) {
      filter.push({ terms: { storeId: [...filters.storeIds] } });
    }

    if (filters.text !== undefined) {
      filter.push(this.#buildTextMatchClause(filters.text));
      should.push(
        this.#buildTextScoreClause('title', filters.text, TITLE_BOOST),
        this.#buildTextScoreClause(
          'description',
          filters.text,
          DESCRIPTION_BOOST,
        ),
      );
    }

    return { bool: { filter, should } };
  }

  #buildLowestPriceClause({
    currencyCode,
    maximum,
    minimum,
  }: LowestPriceFilter): QueryContainer {
    return {
      nested: {
        path: 'lowestPrices',
        query: {
          bool: {
            filter: [
              { term: { 'lowestPrices.currencyCode': currencyCode } },
              {
                range: {
                  'lowestPrices.amount': {
                    ...(minimum === undefined
                      ? {}
                      : { gte: toNumericAmount(minimum) }),
                    ...(maximum === undefined
                      ? {}
                      : { lte: toNumericAmount(maximum) }),
                  },
                },
              },
            ],
          },
        },
      },
    };
  }

  #buildTextMatchClause(text: string): QueryContainer {
    return {
      dis_max: {
        queries: [
          {
            match: {
              searchedText: {
                fuzziness: TYPO_TOLERANCE,
                minimum_should_match: EVERY_WORD_UP_TO_TWO_THEN_THREE_QUARTERS,
                query: text,
              },
            },
          },
          {
            match_bool_prefix: {
              searchedText: {
                fuzziness: TYPO_TOLERANCE,
                operator: 'and',
                query: text,
              },
            },
          },
        ],
      },
    };
  }

  #buildTextScoreClause(
    field: 'description' | 'title',
    text: string,
    boost: number,
  ): QueryContainer {
    return {
      dis_max: {
        boost,
        queries: [
          { match: { [field]: { fuzziness: TYPO_TOLERANCE, query: text } } },
          {
            match_bool_prefix: {
              [field]: {
                boost: UNFINISHED_WORD_BOOST,
                fuzziness: TYPO_TOLERANCE,
                query: text,
              },
            },
          },
        ],
      },
    };
  }
}
