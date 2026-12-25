import { beforeAll, describe, expect, it } from 'vitest';

import { areDistinct } from './areDistinct.js';

describe(areDistinct, () => {
  describe.each<[string, string[], boolean]>([
    ['no values', [], true],
    ['distinct values', ['a', 'b'], true],
    ['a repeated value', ['a', 'b', 'a'], false],
  ])('having %s', (_: string, valuesFixture: string[], expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = areDistinct(valuesFixture);
      });

      it('should return the expected value', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
