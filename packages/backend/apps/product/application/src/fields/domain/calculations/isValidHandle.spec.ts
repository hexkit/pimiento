import { beforeAll, describe, expect, it } from 'vitest';

import { isValidHandle } from './isValidHandle.js';

describe(isValidHandle, () => {
  describe.each<[string, string, boolean]>([
    ['words joined by hyphens', 'linen-shirt-2', true],
    ['a handle of 255 characters', 'a'.repeat(255), true],
    ['a handle of 256 characters', 'a'.repeat(256), false],
    ['an empty handle', '', false],
    ['uppercase letters', 'Linen', false],
    ['a leading hyphen', '-linen', false],
    ['two hyphens in a row', 'linen--shirt', false],
    ['a space', 'linen shirt', false],
  ])('having %s', (_: string, handleFixture: string, expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isValidHandle(handleFixture);
      });

      it('should return the expected value', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
