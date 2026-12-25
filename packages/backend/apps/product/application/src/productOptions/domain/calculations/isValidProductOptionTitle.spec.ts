import { beforeAll, describe, expect, it } from 'vitest';

import { isValidProductOptionTitle } from './isValidProductOptionTitle.js';

describe(isValidProductOptionTitle, () => {
  describe.each<[string, string, boolean]>([
    ['a title of 128 characters', 'a'.repeat(128), true],
    ['a title of 129 characters', 'a'.repeat(129), false],
    ['an empty title', '', false],
  ])('having %s', (_: string, titleFixture: string, expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isValidProductOptionTitle(titleFixture);
      });

      it('should return the expected value', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
