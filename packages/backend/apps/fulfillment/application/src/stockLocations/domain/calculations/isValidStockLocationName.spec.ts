import { beforeAll, describe, expect, it } from 'vitest';

import { isValidStockLocationName } from './isValidStockLocationName.js';

describe(isValidStockLocationName, () => {
  describe.each<[string, string, boolean]>([
    ['a name of 128 characters', 'a'.repeat(128), true],
    ['a name of 129 characters', 'a'.repeat(129), false],
    ['a blank name', ' ', false],
  ])('having %s', (_: string, nameFixture: string, expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isValidStockLocationName(nameFixture);
      });

      it('should return the expected result', () => {
        expect(result).toBe(expected);
      });
    });
  });
});
