import { beforeAll, describe, expect, it } from 'vitest';

import { isPartialSearchText } from './isPartialSearchText.ts';

describe(isPartialSearchText, () => {
  describe.each<[string, string, boolean]>([
    ['two characters', 'TV', false],
    ['two characters outside the basic plane', '👕👖', false],
    ['three characters', 'hat', true],
  ])('having %s', (_: string, textFixture: string, expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isPartialSearchText(textFixture);
      });

      it(`should return ${String(expected)}`, () => {
        expect(result).toBe(expected);
      });
    });
  });
});
