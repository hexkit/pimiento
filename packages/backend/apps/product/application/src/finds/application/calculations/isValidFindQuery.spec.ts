import { beforeAll, describe, expect, it } from 'vitest';

import { type FindQuery } from '../models/FindQuery.js';
import { isValidFindQuery } from './isValidFindQuery.js';

function buildIds(length: number): string[] {
  return Array.from({ length }, (): string => 'id');
}

describe(isValidFindQuery, () => {
  describe.each<[string, FindQuery, string | undefined, boolean]>([
    [
      'no filters and no pagination',
      { filters: {}, pagination: undefined },
      undefined,
      true,
    ],
    [
      'a searched text of 3 characters',
      { filters: {}, pagination: undefined },
      'Pic',
      true,
    ],
    [
      'a searched text of 3 code points of 2 UTF-16 units each',
      { filters: {}, pagination: undefined },
      '𝒜𝒜𝒜',
      true,
    ],
    [
      'a searched text of 2 characters within white space',
      { filters: {}, pagination: undefined },
      '  Pi  ',
      false,
    ],
    [
      'an empty searched text',
      { filters: {}, pagination: undefined },
      '',
      false,
    ],
    [
      'a valid pagination',
      { filters: {}, pagination: { page: 1, pageSize: 50 } },
      undefined,
      true,
    ],
    [
      'an invalid pagination',
      { filters: {}, pagination: { page: 0, pageSize: 10 } },
      undefined,
      false,
    ],
    [
      '50 ids and a pagination',
      { filters: { ids: buildIds(50) }, pagination: { page: 1, pageSize: 10 } },
      undefined,
      true,
    ],
    [
      '51 ids and a pagination',
      { filters: { ids: buildIds(51) }, pagination: { page: 1, pageSize: 10 } },
      undefined,
      false,
    ],
    [
      '51 ids and no pagination',
      { filters: { ids: buildIds(51) }, pagination: undefined },
      undefined,
      true,
    ],
  ])(
    'having %s',
    (
      _: string,
      queryFixture: FindQuery,
      searchedTextFixture: string | undefined,
      expected: boolean,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isValidFindQuery(queryFixture, searchedTextFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
