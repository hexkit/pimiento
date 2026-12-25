import { beforeAll, describe, expect, it } from 'vitest';

import { isValidProductTypeValue } from './isValidProductTypeValue.js';

describe(isValidProductTypeValue, () => {
  describe.each<[string, string, boolean]>([
    ['128 characters', 'a'.repeat(128), true],
    ['129 characters', 'a'.repeat(129), false],
    ['no characters', '', false],
  ])(
    'having a value of %s',
    (_: string, valueFixture: string, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isValidProductTypeValue(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
