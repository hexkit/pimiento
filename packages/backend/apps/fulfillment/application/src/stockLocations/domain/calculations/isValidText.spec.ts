import { beforeAll, describe, expect, it } from 'vitest';

import { isValidText } from './isValidText.js';

describe(isValidText, () => {
  describe.each<[string, string, boolean]>([
    ['a text as long as the maximum', 'abc', true],
    ['a text of astral characters as long as the maximum', '😀😀😀', true],
    ['a text longer than the maximum', 'abcd', false],
    ['an empty text', '', false],
    ['a blank text', '  ', false],
    ['a text with a null character', 'a\0', false],
  ])('having %s', (_: string, valueFixture: string, expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isValidText(valueFixture, 3);
      });

      it('should return the expected result', () => {
        expect(result).toBe(expected);
      });
    });
  });
});
