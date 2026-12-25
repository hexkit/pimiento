import { beforeAll, describe, expect, it } from 'vitest';

import { areValidRelatedIds } from './areValidRelatedIds.js';

describe(areValidRelatedIds, () => {
  describe.each<[string, string[], boolean]>([
    ['no ids', [], true],
    ['an id repeated in uppercase', ['a', 'A'], false],
    [
      '51 ids',
      Array.from({ length: 51 }, (_value: unknown, index: number): string =>
        String(index),
      ),
      false,
    ],
  ])('having %s', (_: string, idsFixture: string[], expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = areValidRelatedIds(idsFixture);
      });

      it('should return the expected value', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
