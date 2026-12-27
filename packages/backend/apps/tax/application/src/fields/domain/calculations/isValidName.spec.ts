import { beforeAll, describe, expect, it } from 'vitest';

import { isValidName } from './isValidName.js';

describe(isValidName, () => {
  describe.each<[string, string, boolean]>([
    ['a name', 'Books', true],
    ['an empty name', '', false],
    ['only spaces', '  ', false],
    ['a name with a null character', 'Bo\0oks', false],
    ['a name of 128 characters', 'a'.repeat(128), true],
    ['a name of 129 characters', 'a'.repeat(129), false],
  ])('having %s', (_: string, nameFixture: string, expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isValidName(nameFixture);
      });

      it(`should return ${String(expected)}`, () => {
        expect(result).toBe(expected);
      });
    });
  });
});
