import { beforeAll, describe, expect, it } from 'vitest';

import { matchesHttpPathPattern } from './matchesHttpPathPattern.js';

describe(matchesHttpPathPattern, () => {
  describe.each<[string, string, string, boolean]>([
    ['the same static path', '/v1/users/me', '/v1/users/me', true],
    ['another static path', '/v1/users/me', '/v1/users/you', false],
    ['a longer path', '/v1/users/me', '/v1/users/me/roles', false],
    ['a shorter path', '/v1/users/me', '/v1/users', false],
    [
      'a path with a value for the parameter',
      '/v1/stores/:storeId',
      '/v1/stores/0f0e8b1c-7f3a-4c4e-9a52-2d1b3c4d5e6f',
      true,
    ],
    [
      'a path with an empty parameter',
      '/v1/stores/:storeId',
      '/v1/stores/',
      false,
    ],
    [
      'a path with an extra segment after the parameter',
      '/v1/stores/:storeId',
      '/v1/stores/a/b',
      false,
    ],
  ])(
    'having %s',
    (
      _: string,
      patternFixture: string,
      pathFixture: string,
      expected: boolean,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = matchesHttpPathPattern(patternFixture, pathFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
