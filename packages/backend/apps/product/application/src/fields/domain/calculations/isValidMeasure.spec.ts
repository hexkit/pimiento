import { beforeAll, describe, expect, it } from 'vitest';

import { isValidMeasure } from './isValidMeasure.js';

describe(isValidMeasure, () => {
  describe.each<[string, number, boolean]>([
    ['zero', 0, true],
    ['a decimal number', 1.5, true],
    ['a negative number', -1, false],
    ['NaN', NaN, false],
    ['infinity', Infinity, false],
  ])('having %s', (_: string, measureFixture: number, expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isValidMeasure(measureFixture);
      });

      it('should return the expected value', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
