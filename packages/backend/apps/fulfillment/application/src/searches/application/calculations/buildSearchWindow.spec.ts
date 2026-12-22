import { beforeAll, describe, expect, it } from 'vitest';

import { type NameSearch } from '../models/NameSearch.js';
import { type SearchWindow } from '../models/SearchWindow.js';
import { buildSearchWindow } from './buildSearchWindow.js';

describe(buildSearchWindow, () => {
  describe.each<[string, NameSearch, SearchWindow]>([
    [
      'no page and no page size',
      { nameLike: 'Pick', page: undefined, pageSize: undefined },
      { limit: 10, offset: 0 },
    ],
    [
      'page 2',
      { nameLike: 'Pick', page: 2, pageSize: undefined },
      { limit: 10, offset: 10 },
    ],
    [
      'page size 5',
      { nameLike: 'Pick', page: undefined, pageSize: 5 },
      { limit: 5, offset: 0 },
    ],
    [
      'page 3 and page size 20',
      { nameLike: 'Pick', page: 3, pageSize: 20 },
      { limit: 20, offset: 40 },
    ],
  ])(
    'having %s',
    (_: string, searchFixture: NameSearch, expected: SearchWindow) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildSearchWindow(searchFixture);
        });

        it('should return the window', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
