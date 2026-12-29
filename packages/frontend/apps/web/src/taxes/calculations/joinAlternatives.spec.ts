import { beforeAll, describe, expect, it } from 'vitest';

import { joinAlternatives } from './joinAlternatives.ts';

describe(joinAlternatives, () => {
  describe.each<[string, string[], string]>([
    ['one text', ['a'], 'a'],
    ['two texts', ['a', 'b'], 'a or b'],
    ['three texts', ['a', 'b', 'c'], 'a, b, or c'],
  ])('having %s', (_: string, inputFixture: string[], expected: string) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = joinAlternatives(inputFixture);
      });

      it('should join them', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
