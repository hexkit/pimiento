import { beforeAll, describe, expect, it } from 'vitest';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { SearchFixtures } from '../fixtures/SearchFixtures.ts';
import { type SearchCriteria } from '../models/SearchCriteria.ts';
import { type SearchParameters } from '../models/SearchParameters.ts';
import { readSearchCriteria } from './readSearchCriteria.ts';

describe(readSearchCriteria, () => {
  describe.each<[string, SearchParameters, SearchCriteria]>([
    ['no parameters', {}, SearchFixtures.anyCriteria],
    [
      'every parameter',
      {
        currency: 'usd',
        max: '20',
        min: '10.50',
        page: '2',
        q: ' linen shirt ',
        sort: 'price-desc',
        store: StoreFixtures.any.id,
      },
      SearchFixtures.withEveryFilterCriteria,
    ],
    [
      'invalid parameters',
      {
        currency: 'US$',
        max: '-1',
        min: 'cheap',
        page: '0',
        q: ['a', 'b'],
        sort: 'name',
        store: '',
      },
      SearchFixtures.anyCriteria,
    ],
    [
      'an ascending price sort, a page after the last one and a text over 200 characters',
      { page: '9999', q: 'a'.repeat(201), sort: 'price-asc' },
      {
        ...SearchFixtures.anyCriteria,
        page: 416,
        sort: 'price-asc',
        text: 'a'.repeat(200),
      },
    ],
  ])(
    'having %s',
    (
      _: string,
      parametersFixture: SearchParameters,
      expected: SearchCriteria,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readSearchCriteria(parametersFixture);
        });

        it('should return the criteria', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
