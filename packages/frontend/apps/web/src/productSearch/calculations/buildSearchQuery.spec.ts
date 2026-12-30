import { beforeAll, describe, expect, it } from 'vitest';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { SearchFixtures } from '../fixtures/SearchFixtures.ts';
import { type SearchCriteria } from '../models/SearchCriteria.ts';
import { buildSearchQuery } from './buildSearchQuery.ts';

describe(buildSearchQuery, () => {
  describe.each<[string, SearchCriteria, Record<string, string>]>([
    ['the default criteria', SearchFixtures.anyCriteria, {}],
    [
      'every filter',
      SearchFixtures.withEveryFilterCriteria,
      {
        currency: 'usd',
        max: '20',
        min: '10.50',
        q: 'linen shirt',
        sort: 'price-desc',
        store: StoreFixtures.any.id,
      },
    ],
  ])(
    'having %s',
    (
      _: string,
      criteriaFixture: SearchCriteria,
      expected: Record<string, string>,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildSearchQuery(criteriaFixture);
        });

        it('should return the parameters that differ from the default', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
