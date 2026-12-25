import { beforeAll, describe, expect, it } from 'vitest';

import { isUnsetOr } from './isUnsetOr.js';

describe(isUnsetOr, () => {
  describe.each<
    [string, string | null | undefined, (value: string) => boolean, boolean]
  >([
    ['undefined', undefined, (): boolean => false, true],
    ['null', null, (): boolean => false, true],
    ['a valid value', 'a', (): boolean => true, true],
    ['an invalid value', 'a', (): boolean => false, false],
  ])(
    'having %s',
    (
      _: string,
      valueFixture: string | null | undefined,
      isValidFixture: (value: string) => boolean,
      expected: boolean,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isUnsetOr(valueFixture, isValidFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
