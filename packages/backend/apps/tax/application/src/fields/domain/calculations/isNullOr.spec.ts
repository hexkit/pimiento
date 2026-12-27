import { beforeAll, describe, expect, it } from 'vitest';

import { isNullOr } from './isNullOr.js';

describe(isNullOr, () => {
  describe.each<[string, string | null, boolean]>([
    ['null', null, true],
    ['a valid value', 'valid', true],
    ['an invalid value', 'invalid', false],
  ])(
    'having %s',
    (_: string, valueFixture: string | null, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isNullOr(
            valueFixture,
            (value: string): boolean => value === 'valid',
          );
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
