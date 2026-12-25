import { beforeAll, describe, expect, it } from 'vitest';

import { sortByIds } from './sortByIds.js';

describe(sortByIds, () => {
  describe.each<[string, { id: string }[], string[], { id: string }[]]>([
    ['no items', [], [], []],
    [
      'items in another order',
      [{ id: 'a' }, { id: 'b' }],
      ['b', 'a'],
      [{ id: 'b' }, { id: 'a' }],
    ],
  ])(
    'having %s',
    (
      _: string,
      itemsFixture: { id: string }[],
      idsFixture: string[],
      expected: { id: string }[],
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = sortByIds(itemsFixture, idsFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
