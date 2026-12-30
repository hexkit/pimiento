import { beforeAll, describe, expect, it } from 'vitest';

import { type SearchCriteria } from '../models/SearchCriteria.ts';
import { buildSearchHref } from './buildSearchHref.ts';

describe(buildSearchHref, () => {
  describe.each<[string, Partial<SearchCriteria>, string]>([
    ['no criteria', {}, '/search'],
    ['a text', { text: 'red shirt' }, '/search?q=red+shirt'],
    ['a page', { page: 3, sort: 'price-asc' }, '/search?sort=price-asc'],
  ])(
    'having %s',
    (_: string, criteriaFixture: Partial<SearchCriteria>, expected: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildSearchHref(criteriaFixture);
        });

        it('should return the link to the first page', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
