import { beforeAll, describe, expect, it } from 'vitest';

import { type NameSearch } from '../models/NameSearch.js';
import { isValidNameSearch } from './isValidNameSearch.js';

describe(isValidNameSearch, () => {
  describe.each<[string, NameSearch, boolean]>([
    [
      'a name of 3 characters',
      { nameLike: 'Pic', page: undefined, pageSize: undefined },
      true,
    ],
    [
      'a name of 3 code points of 2 UTF-16 units each',
      { nameLike: '𝒜𝒜𝒜', page: undefined, pageSize: undefined },
      true,
    ],
    [
      'a name of 2 characters within white space',
      { nameLike: '  Pi  ', page: undefined, pageSize: undefined },
      false,
    ],
    [
      'an empty name',
      { nameLike: '', page: undefined, pageSize: undefined },
      false,
    ],
    [
      'page 1 and page size 50',
      { nameLike: 'Pick', page: 1, pageSize: 50 },
      true,
    ],
    ['page 0', { nameLike: 'Pick', page: 0, pageSize: undefined }, false],
    ['page 1.5', { nameLike: 'Pick', page: 1.5, pageSize: undefined }, false],
    ['page size 0', { nameLike: 'Pick', page: undefined, pageSize: 0 }, false],
    [
      'page size 51',
      { nameLike: 'Pick', page: undefined, pageSize: 51 },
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
