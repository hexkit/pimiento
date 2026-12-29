import { beforeAll, describe, expect, it } from 'vitest';

import { type FindQuery } from '../models/FindQuery.js';
import { isValidFindQuery } from './isValidFindQuery.js';

function buildIds(length: number): string[] {
  return Array.from({ length }, (): string => 'id');
}

describe(isValidFindQuery, () => {
  describe.each<[string, FindQuery, boolean]>([
    [
      'no filters and no pagination',
      { filters: {}, pagination: undefined },
      true,
    ],
    [
      'a name of 3 characters',
      { filters: { nameLike: 'Pic' }, pagination: undefined },
      true,
    ],
    [
      'a name of 3 code points of 2 UTF-16 units each',
      { filters: { nameLike: '𝒜𝒜𝒜' }, pagination: undefined },
      true,
    ],
    [
      'a name of 2 characters within white space',
      { filters: { nameLike: '  Pi  ' }, pagination: undefined },
      false,
    ],
    [
      'a name with a NUL character',
      { filters: { nameLike: 'Bo\0oks' }, pagination: undefined },
      false,
    ],
    [
      'an empty name',
      { filters: { nameLike: '' }, pagination: undefined },
      false,
    ],
    [
      'a valid pagination',
      { filters: {}, pagination: { page: 1, pageSize: 50 } },
      true,
    ],
    [
      'an invalid pagination',
      { filters: {}, pagination: { page: 0, pageSize: 10 } },
      false,
    ],
    [
      '50 ids and a pagination',
      { filters: { ids: buildIds(50) }, pagination: { page: 1, pageSize: 10 } },
      true,
    ],
    [
      '51 ids and a pagination',
      { filters: { ids: buildIds(51) }, pagination: { page: 1, pageSize: 10 } },
      false,
    ],
    [
      '51 ids and no pagination',
      { filters: { ids: buildIds(51) }, pagination: undefined },
      true,
    ],
  ])('having %s', (_: string, queryFixture: FindQuery, expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isValidFindQuery(queryFixture);
      });

      it(`should return ${String(expected)}`, () => {
        expect(result).toBe(expected);
      });
    });
  });
});
