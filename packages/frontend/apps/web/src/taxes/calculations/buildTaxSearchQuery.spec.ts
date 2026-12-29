import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxSearchCriteria } from '../models/TaxSearchCriteria.ts';
import { buildTaxSearchQuery } from './buildTaxSearchQuery.ts';

describe(buildTaxSearchQuery, () => {
  describe.each<[string, TaxSearchCriteria, string]>([
    ['only a page', { page: 2, pageSize: 20 }, 'page=2&pageSize=20'],
    [
      'every criterion',
      { ids: ['a', 'b'], nameLike: 'a b', page: 1, pageSize: 5 },
      'ids=a&ids=b&nameLike=a+b&page=1&pageSize=5',
    ],
  ])(
    'having %s',
    (_: string, inputFixture: TaxSearchCriteria, expected: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildTaxSearchQuery(inputFixture);
        });

        it('should return the query', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
