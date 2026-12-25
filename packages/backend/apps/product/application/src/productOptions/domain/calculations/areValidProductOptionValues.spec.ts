import { beforeAll, describe, expect, it } from 'vitest';

import { areValidProductOptionValues } from './areValidProductOptionValues.js';

describe(areValidProductOptionValues, () => {
  describe.each<[string, string[], boolean]>([
    ['two values', ['S', 'M'], true],
    ['no values', [], false],
    ['a repeated value', ['S', 'S'], false],
    ['an empty value', [''], false],
    ['a value of 129 characters', ['a'.repeat(129)], false],
    [
      '101 values',
      Array.from({ length: 101 }, (_value: unknown, index: number): string =>
        String(index),
      ),
      false,
    ],
  ])('having %s', (_: string, valuesFixture: string[], expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = areValidProductOptionValues(valuesFixture);
      });

      it('should return the expected value', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
