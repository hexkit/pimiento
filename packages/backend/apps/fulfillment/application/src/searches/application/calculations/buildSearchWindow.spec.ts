import { beforeAll, describe, expect, it } from 'vitest';

import { type PageRequest } from '../models/PageRequest.js';
import { type SearchWindow } from '../models/SearchWindow.js';
import { buildSearchWindow } from './buildSearchWindow.js';

describe(buildSearchWindow, () => {
  describe.each<[string, PageRequest, SearchWindow]>([
    [
      'no page and no page size',
      { page: undefined, pageSize: undefined },
      { limit: 10, offset: 0 },
    ],
    ['page 2', { page: 2, pageSize: undefined }, { limit: 10, offset: 10 }],
    ['page size 5', { page: undefined, pageSize: 5 }, { limit: 5, offset: 0 }],
    [
      'page 3 and page size 20',
      { page: 3, pageSize: 20 },
      { limit: 20, offset: 40 },
    ],
  ])(
    'having %s',
    (_: string, searchFixture: PageRequest, expected: SearchWindow) => {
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
