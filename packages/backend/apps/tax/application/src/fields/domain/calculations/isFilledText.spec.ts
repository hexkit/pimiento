import { beforeAll, describe, expect, it } from 'vitest';

import { isFilledText } from './isFilledText.js';

describe(isFilledText, () => {
  describe.each<[string, string, boolean]>([
    ['a text', 'Books', true],
    ['an empty text', '', false],
    ['only spaces', '  ', false],
    ['a text with a null character', 'Bo\0oks', false],
  ])('having %s', (_: string, valueFixture: string, expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isFilledText(valueFixture);
      });

      it(`should return ${String(expected)}`, () => {
        expect(result).toBe(expected);
      });
    });
  });
});
