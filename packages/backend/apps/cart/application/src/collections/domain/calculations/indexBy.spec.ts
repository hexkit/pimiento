import { beforeAll, describe, expect, it } from 'vitest';

import { indexBy } from './indexBy.js';

describe(indexBy, () => {
  describe.each<[string, { id: string }[], Map<string, { id: string }>]>([
    ['no items', [], new Map()],
    [
      'two items',
      [{ id: '1' }, { id: '2' }],
      new Map([
        ['1', { id: '1' }],
        ['2', { id: '2' }],
      ]),
    ],
  ])(
    'having %s',
    (
      _: string,
      itemsFixture: { id: string }[],
      expected: Map<string, { id: string }>,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = indexBy(
            itemsFixture,
            ({ id }: { id: string }): string => id,
          );
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
