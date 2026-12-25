import { beforeAll, describe, expect, it } from 'vitest';

import { isValidText } from './isValidText.js';

describe(isValidText, () => {
  describe.each<[string, string, number, boolean]>([
    ['a text of the maximum length', 'abc', 3, true],
    ['a text of 3 code points of 2 UTF-16 units each', '𝒜𝒜𝒜', 3, true],
    ['a text above the maximum length', 'abcd', 3, false],
    ['an empty text', '', 3, false],
    ['a blank text', '  ', 3, false],
    ['a text with a null character', 'a\0', 3, false],
  ])(
    'having %s',
    (
      _: string,
      valueFixture: string,
      maximumLengthFixture: number,
      expected: boolean,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isValidText(valueFixture, maximumLengthFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
