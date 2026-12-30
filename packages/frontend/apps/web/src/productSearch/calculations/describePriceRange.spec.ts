import { beforeAll, describe, expect, it } from 'vitest';

import { SearchFixtures } from '../fixtures/SearchFixtures.ts';
import { type SearchCriteria } from '../models/SearchCriteria.ts';
import { describePriceRange } from './describePriceRange.ts';

describe(describePriceRange, () => {
  describe.each<[string, Partial<SearchCriteria>, string | undefined]>([
    ['no limits', {}, undefined],
    ['a minimum', { minimumPrice: '5' }, 'From 5 EUR'],
    ['a maximum', { maximumPrice: '9' }, 'Up to 9 EUR'],
    ['both limits', { maximumPrice: '9', minimumPrice: '5' }, '5 to 9 EUR'],
  ])(
    'having %s',
    (
      _: string,
      criteriaFixture: Partial<SearchCriteria>,
      expected: string | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = describePriceRange({
            ...SearchFixtures.anyCriteria,
            ...criteriaFixture,
          });
        });

        it('should return the text', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
