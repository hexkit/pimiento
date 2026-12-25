import { beforeAll, describe, expect, it } from 'vitest';

import { moveItem } from './moveItem.ts';

describe(moveItem, () => {
  describe.each<[string, number, number, string[]]>([
    ['an earlier position', 2, 1, ['a', 'c', 'b']],
    ['a later position', 0, 1, ['b', 'a', 'c']],
    ['the last position', 0, 2, ['b', 'c', 'a']],
  ])(
    'having %s',
    (
      _: string,
      fromIndexFixture: number,
      toIndexFixture: number,
      expected: string[],
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = moveItem(['a', 'b', 'c'], fromIndexFixture, toIndexFixture);
        });

        it('should return the items in their new order', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
