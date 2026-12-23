import { beforeAll, describe, expect, it } from 'vitest';

import { type NameSearch } from '../models/NameSearch.js';
import { isValidNameSearch } from './isValidNameSearch.js';

describe(isValidNameSearch, () => {
  describe.each<[string, NameSearch, boolean]>([
    [
      'a name of 3 characters',
      { ids: undefined, nameLike: 'Pic', page: undefined, pageSize: undefined },
      true,
    ],
    [
      'a name of 3 code points of 2 UTF-16 units each',
      { ids: undefined, nameLike: '𝒜𝒜𝒜', page: undefined, pageSize: undefined },
      true,
    ],
    [
      'a name of 2 characters within white space',
      {
        ids: undefined,
        nameLike: '  Pi  ',
        page: undefined,
        pageSize: undefined,
      },
      false,
    ],
    [
      '50 ids',
      {
        ids: Array.from({ length: 50 }, (): string => 'id'),
        nameLike: undefined,
        page: undefined,
        pageSize: undefined,
      },
      true,
    ],
    [
      '51 ids',
      {
        ids: Array.from({ length: 51 }, (): string => 'id'),
        nameLike: undefined,
        page: undefined,
        pageSize: undefined,
      },
      false,
    ],
    [
      'no name',
      {
        ids: undefined,
        nameLike: undefined,
        page: undefined,
        pageSize: undefined,
      },
      true,
    ],
    [
      'an empty name',
      { ids: undefined, nameLike: '', page: undefined, pageSize: undefined },
      false,
    ],
    [
      'page 1 and page size 50',
      { ids: undefined, nameLike: 'Pick', page: 1, pageSize: 50 },
      true,
    ],
    [
      'page 0',
      { ids: undefined, nameLike: 'Pick', page: 0, pageSize: undefined },
      false,
    ],
    [
      'page 1.5',
      { ids: undefined, nameLike: 'Pick', page: 1.5, pageSize: undefined },
      false,
    ],
    [
      'page size 0',
      { ids: undefined, nameLike: 'Pick', page: undefined, pageSize: 0 },
      false,
    ],
    [
      'page size 51',
      { ids: undefined, nameLike: 'Pick', page: undefined, pageSize: 51 },
      false,
    ],
  ])('having %s', (_: string, searchFixture: NameSearch, expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isValidNameSearch(searchFixture);
      });

      it(`should return ${String(expected)}`, () => {
        expect(result).toBe(expected);
      });
    });
  });
});
