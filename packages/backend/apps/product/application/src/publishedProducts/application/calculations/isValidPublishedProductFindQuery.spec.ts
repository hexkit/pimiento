import { beforeAll, describe, expect, it } from 'vitest';

import { MAX_PAGE_SIZE } from '@pimiento/backend-common';

import { PublishedProductFindQueryFixtures } from '../fixtures/PublishedProductFindQueryFixtures.js';
import { PublishedProductFindQuery } from '../models/PublishedProductFindQuery.js';
import { isValidPublishedProductFindQuery } from './isValidPublishedProductFindQuery.js';

describe(isValidPublishedProductFindQuery, () => {
  describe.each<[string, Partial<PublishedProductFindQuery>, boolean]>([
    ['the largest page', { pagination: { page: 1, pageSize: 5 } }, true],
    [
      'a page that is too large',
      { pagination: { page: 1, pageSize: 6 } },
      false,
    ],
    ['no page', { pagination: { page: 0, pageSize: 5 } }, false],
    [
      'too many ids',
      {
        filters: {
          ids: Array.from({ length: MAX_PAGE_SIZE + 1 }, (): string => 'id'),
        },
      },
      false,
    ],
  ])(
    'having %s',
    (
      _: string,
      changesFixture: Partial<PublishedProductFindQuery>,
      expected: boolean,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isValidPublishedProductFindQuery(
            new PublishedProductFindQuery({
              filters: PublishedProductFindQueryFixtures.any.filters,
              pagination: PublishedProductFindQueryFixtures.any.pagination,
              ...changesFixture,
            }),
          );
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
